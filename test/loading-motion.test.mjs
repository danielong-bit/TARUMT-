import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildInFrames,framePause} from '../src/build-stages.mjs';

test('loading yields at a shared deadline even across short consecutive generators',async t=>{
 const real=globalThis.performance;
 let now=0;
 globalThis.performance={now:()=>now};
 t.after(()=>{globalThis.performance=real;});
 const pause=framePause(6),times=[];
 const observed=Object.assign(async()=>{times.push(now);await pause();},{due:pause.due});
 function* work(n){for(let i=0;i<n;i++){now++;yield;}return n;}
 for(const n of [4,3,5,1])assert.equal(await buildInFrames(work(n),observed),n);
 assert.deepEqual(times,[6,12]);
});
test('shuttle and cat keep one clock during direct map loading',()=>{
 const css=readFileSync(new URL('../src/loading/loading.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/data-home|campus-start/);
 assert.match(css,/--trip:9s;--start:-1.44s/);
 assert.match(css,/\.kl-shuttle,\.kl-body,\.kl-brake,\.kl-left-door,\.kl-right-door,\.kl-tyre,\.kl-cat-head\{/);
});
test('the isolated cat retains its pavement position, jump and full heart path',()=>{
 const svg=readFileSync(new URL('../src/loading/kerb.svg',import.meta.url),'utf8');
 const [,x,y,w,h]=svg.match(/kl-pet-window" viewBox="(-?\d+) (-?\d+) (\d+) (\d+)"/).map(Number);
 assert.equal(x+w/2,0);
 assert.ok(y<=-72-65&&y+h>=4);
 assert.match(svg,/<ellipse[^>]+cy="0"/);
 const css=readFileSync(new URL('../src/loading/loading.css',import.meta.url),'utf8');
 assert.equal(css.match(/left:var\(--cat-x\)/g).length,2);
 const busBottom=Number(css.match(/\.kl-shuttle\{position:absolute;bottom:([\d.]+)%/)[1]);
 assert.ok(420*(1-busBottom/100)<357,'rightbound shuttle must stay above the centre stripe');
});
