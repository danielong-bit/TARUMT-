import test from 'node:test';
import assert from 'node:assert/strict';
import {smoothBudget,walkBufferRatio} from '../src/smooth.mjs';
import {baseRatio} from '../src/frame-budget.mjs';

function feed(b,fps,n=480){
 let changes=0;
 for(let i=0;i<n;i++)if(b.sample(1000/fps))changes++;
 return changes;
}
test('Smooth sheds effects before resizing, bounds each rate and recovers',()=>{
 for(const [fps,tier] of [[60,0],[40,0],[30,1],[25,2],[20,3],[10,3]]){
  const b=smoothBudget();
  assert.equal(feed(b,fps,16),0);
  assert.equal(b.busy,fps<60);
  assert.equal(feed(b,fps),tier);
  assert.equal(b.tier,tier);
  const ratio=walkBufferRatio(390,844,baseRatio(390,844,3,true),b.scale,{smooth:true});
  if(fps>=30)assert.deepEqual([390,844].map(x=>Math.floor(x*ratio)),fps===30?[335,725]:[372,806]);
  assert.equal(feed(b,60),tier);
  assert.equal(b.scale,1);
  assert.equal(b.busy,false);
 }
});
test('Smooth ignores isolated stalls, mixed refresh and suspended tabs',()=>{
 const b=smoothBudget();
 for(let i=0;i<480;i++)b.sample(i%90===0?300:i%2?33.33:16.67);
 assert.equal(b.scale,1);
 b.sample(1500);
 assert.equal(b.busy,false);
 feed(b,15,31);b.reset();feed(b,15,16);
 assert.equal(b.scale,1);
});
