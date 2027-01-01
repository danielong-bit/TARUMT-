import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import config from '../vite.config.mjs';

const plugin=config.plugins.find(p=>p.name==='tar-umt-opening');
const html=plugin.transformIndexHtml(readFileSync(new URL('../index.html',import.meta.url),'utf8'));
const intro=html.slice(0,html.indexOf('</dialog>'));

test('the KL scene and the emblem can share one offline document without SVG ID collisions',()=>{
 const ids=new Set();
 for(const [,id] of intro.matchAll(/ id="([^"]+)"/g)){
  assert.ok(!ids.has(id),'duplicate '+id);
  ids.add(id);
 }
 for(const [,id] of intro.matchAll(/(?: href="|url\()#([^")]+)/g))assert.ok(ids.has(id),'missing '+id);
 const scene=intro.slice(intro.indexOf('<div class="kl-sky"'));
 for(const name of ['kl-bough','kl-fronds','kl-skyline','kl-gate','kl-body','kl-kerb','kl-cat','kl-heart'])assert.ok(scene.includes('class="'+name+'"'),name);
 assert.match(scene,/<title>TAR UMT · Gate 1<\/title>/);
 assert.match(scene,/<title>TAR UMT arena<\/title>/);
 assert.match(scene,/<use href="#kl-arena-letters" fill="#ff9129"/);
 assert.match(scene,/<use href="#kl-source"/,'reuse the embedded artwork on the guardhouse');
 assert.doesNotMatch(scene,/<(?:img|image|script|foreignObject)\b| href="(?!#)|url\((?!#)|<!--campus-/);
});

test('the cat responds during streaming, ignores repeated taps and yields to skip when ready',()=>{
 let jumps=0,hearts=0,busy=false;
 const cat={animate(){jumps++;}};
 const heart={animate(){hearts++;busy=true;},getAnimations(){return busy?[{}]:[];}};
 const view={showModal(){this.open=true;},querySelector:s=>({'.kl-cat':cat,'.kl-heart':heart})[s]};
 const pet={};
 const elements={'loading-view':view,'kl-pet':pet,'loading-retry':{}};
 const script=html.match(/<\/dialog>\s*<script>([\s\S]*?)<\/script>/)[1];
 runInNewContext(script,{document:{getElementById:id=>elements[id]},window:{addEventListener(){}}});
 assert.ok(view.open);
 pet.onclick();pet.onclick();
 assert.deepEqual([jumps,hearts],[1,1]);
 busy=false;
 view.onclick=()=>{view.open=false;};
 pet.onclick();view.onclick();
 assert.deepEqual([jumps,hearts],[1,1]);
 assert.equal(view.open,false);
});

test('flight follows completed progress, resets and respects reduced motion',()=>{
 const path={getTotalLength:()=>100,getPointAtLength:d=>({x:d,y:2*d})};
 const art={removeAttribute(){}};
 const svg={setAttribute(){},append(){}};
 let frames,options,plays=0;const reduced={matches:false};
 const holder={style:{},setAttribute(){},append(){},animate(f,o){plays++;frames=f;options=o;}};
 const line={querySelector:s=>s==='.kl-plane'?{cloneNode:()=>art}:path,parentElement:{append(){}}};
 const cat={animate(){}},heart={getAnimations:()=>[]};
 const view={showModal(){this.open=true;},querySelector:s=>({'.kl-cat':cat,'.kl-heart':heart,'.kl-loading-line':line})[s]};
 const elements={'loading-view':view,'kl-pet':{},'loading-retry':{}};
 const script=html.match(/<\/dialog>\s*<script>([\s\S]*?)<\/script>/)[1];
 runInNewContext(script,{document:{getElementById:id=>elements[id],createElement:()=>holder,createElementNS:()=>svg},window:{addEventListener(){},matchMedia:()=>reduced}});
 assert.equal(plays,0);
 view.setFlightProgress(20);
 assert.equal(frames.length,21);assert.ok(options.duration<=200);assert.equal(options.iterations,undefined);
 assert.ok(frames.every(f=>f.transform.startsWith('translate3d(')&&Object.keys(f).sort().join(',')==='opacity,transform'));
 assert.equal(holder.style.transform,frames.at(-1).transform);
 const at20=holder.style.transform;
 view.setFlightProgress(80);
 assert.equal(frames[0].transform,at20);
 assert.equal(frames.length,61);
 view.setFlightProgress(0);
 reduced.matches=true;
 view.setFlightProgress(20);
 assert.equal(plays,2);assert.equal(holder.style.transform,at20);
});
