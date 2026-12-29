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
test('shuttle and cat keep one clock across the launch button transition',()=>{
 const css=readFileSync(new URL('../src/loading/loading.css',import.meta.url),'utf8');
 for(const [,selector,body] of css.matchAll(/([^{}]*\[data-home\][^{}]*)\{([^{}]*)\}/g)){
  assert.doesNotMatch(body,/--trip:|--start:/);
  assert.doesNotMatch(selector,/\.kl-(shuttle|tyre|body|brake|left-door|right-door|cat-head)/);
 }
 assert.match(css,/--trip:9s;--start:-1.44s/);
 assert.match(css,/\.kl-shuttle,\.kl-body,\.kl-brake,\.kl-left-door,\.kl-right-door,\.kl-tyre,\.kl-cat-head\{/);
});
test('the isolated cat retains its pavement position, jump and full heart path',()=>{
 const svg=readFileSync(new URL('../src/loading/kerb.svg',import.meta.url),'utf8');
 const [,x,y,w,h]=svg.match(/kl-pet-window" viewBox="(\d+) (\d+) (\d+) (\d+)"/).map(Number);
 assert.equal(x+520,1236);
 assert.equal(x+w/2,768);
 assert.ok(y<=397-72-65&&y+h>=401);
 assert.match(svg,/translate\(768 397\)/);
});
