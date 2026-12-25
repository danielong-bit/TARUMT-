import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {waitForViewHandoff} from '../src/startup-readiness.mjs';

test('view handoff cannot drain another queue before the first actual frame retires',async()=>{
 let finish,events=[];
 const fence=new Promise(resolve=>{finish=resolve;});
 const transfer=waitForViewHandoff(fence,()=>true,async()=>events.push('next-queue')).then(ok=>events.push(ok?'transfer':'rejected'));
 await Promise.resolve();
 assert.deepEqual(events,[]);
 finish(true);await transfer;
 assert.deepEqual(events,['next-queue','transfer']);
});
test('cancelled, failed and superseded holds cannot transfer a renderer',async()=>{
 let finish,active=true;
 const pending=new Promise(resolve=>{finish=resolve;});
 let drained=0;
 const transfer=waitForViewHandoff(pending,()=>active,async()=>drained++);
 active=false;finish(true);
 assert.equal(await transfer,false);assert.equal(drained,0);
 assert.equal(await waitForViewHandoff(Promise.resolve(false),()=>true,async()=>drained++),false);
 assert.equal(drained,0);
 active=true;
 assert.equal(await waitForViewHandoff(null,()=>active,async()=>{active=false;drained++;}),false);
 assert.equal(drained,1);
});
test('map return and first-frame renderer owners guard every exclusive walking operation',()=>{
 const main=readFileSync(new URL('../src/main.mjs',import.meta.url),'utf8');
 const camera=readFileSync(new URL('../src/overview/camera.mjs',import.meta.url),'utf8');
 const portal=readFileSync(new URL('../src/overview/portal.mjs',import.meta.url),'utf8');
 // Verify the actual call sites are connected to the tested transaction.
 const firstDraw=camera.slice(camera.indexOf('const gl=renderer.getContext(),epoch=contextEpoch'),camera.indexOf('}else rendered();'));
 assert.match(firstDraw,/const invalid=\(\)=>disposed\|\|contextLost\|\|contextEpoch!==epoch/);
 assert.doesNotMatch(firstDraw,/const invalid=([^;]*\bheld\b)/);
 assert.match(firstDraw,/drainGpu\(gl,\{stopped:invalid/);
 assert.match(camera,/waitForViewHandoff\(firstDrawPending,current,/);
 assert.match(camera,/const current=\(\)=>held&&version===holdVersion&&contextEpoch===epoch/);
 assert.match(portal,/const ready=await drained;\s*if\(!currentRequest\(\)\)return;\s*if\(!ready\)\{transfer.cancel\(\);return;\}/);
 assert.match(main,/canCommit:.*!entryRevealRequired&&!entryRevealPending/);
 assert.match(main,/isBusy:.*entryRevealRequired\|\|entryRevealPending/);
 assert.match(main,/function startFilm\(\)\{\s*if\(entryRevealRequired\|\|entryRevealPending/);
 assert.match(main,/if\(button.disabled.*entryRevealRequired\|\|entryRevealPending/);
 const mapReturn=main.slice(main.indexOf('async function overviewFromWalk'),main.indexOf('async function correctWalk'));
 assert.match(mapReturn,/entryRevealRequired\|\|entryRevealPending/);
 assert.match(mapReturn,/if\(entryWarmPending\)await entryWarmPending;/);
 assert.match(mapReturn,/await stopIdleWarm\(\).*\!allowed\(\)/);
 assert.match(mapReturn,/readyForCapture\(allowed\)/);
 assert.match(main,/if\(loading.failed\)\{eraGraphicsBlocked=true;return;\}/);
 assert.match(main,/graphicsEpoch\+\+;eraController.cancel\(\);[\s\S]*?pendingSync=null;pendingStart=0;/);
});


test('entry render uses one current-generation cancellation guard for retry, reveal and terminal paths',()=>{
 const main=readFileSync(new URL('../src/main.mjs',import.meta.url),'utf8');
 const entry=main.slice(main.indexOf('if(entryRevealRequired){',main.indexOf('function renderTick')),main.indexOf('markGpuFence(renderStart,paused)'));
 assert.match(entry,/const stopped=firstWalkingFrameStopped\(gl,epoch,/);
 assert.match(entry,/retryStartupPreparation\([\s\S]*?drainGpu\(gl,\{stopped,[\s\S]*?\{stopped,onRetry:/);
 assert.match(entry,/if\(result.ready&&!stopped\(\)\)/);
 assert.match(entry,/else if\(!stopped\(\)&&result.reason!=='cancelled'\)/);
 assert.match(entry,/catch\(error=>\{[^}]*if\(!stopped\(\)\)/);
 assert.match(main,/if\(loading.failed\)\{eraGraphicsBlocked=true;return;\}/);
});
