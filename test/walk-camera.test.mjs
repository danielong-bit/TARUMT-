import test from 'node:test';
import assert from 'node:assert/strict';
import {createWalkCamera,MAX_BOB,MAX_ROLL} from '../src/walk-camera.mjs';

test('vertical trough meets each footfall, alternating roll even when stride changes',()=>{
 const c=createWalkCamera();
 assert.equal(c.advance(.74,.2,1.48,false,true),false);
 assert.ok(c.bob>0&&c.roll>0);
 assert.equal(c.advance(.815,.18,1.63,false,true),true);
 assert.ok(c.bob<0&&Math.abs(c.roll)<1e-12);
 assert.equal(c.advance(.455,.33,.91,true,true),false);
 assert.ok(c.bob>0&&c.roll<0);
 assert.equal(c.advance(.455,.33,.91,true,true),true);
 assert.ok(c.bob<0&&Math.abs(c.roll)<1e-12);
});

test('camera fades after stopping and snaps off for reduced motion without silencing footsteps',()=>{
 const c=createWalkCamera();
 c.advance(.5,.1,1,false,true);
 const start=c.bob;
 c.advance(0,1/60,1,false,true);
 assert.ok(c.bob>0&&c.bob<start);
 for(let i=0;i<60;i++)c.advance(0,1/60,1,false,true);
 assert.ok(c.bob===0&&c.roll===0);
 assert.ok(c.advance(.5,.1,1,false,false));
 assert.ok(c.bob===0&&c.roll===0);
 c.advance(.2,.04,1,false,true);
 assert.ok(!c.advance(4,.1,1,false,true));
 assert.ok(c.bob===0&&c.roll===0);
});

test('frame rate does not change step count, damping or headroom',()=>{
 let reference;
 for(const fps of [60,10,144]){
  const c=createWalkCamera();
  let hits=0;
  for(let i=0;i<fps*2;i++){
   if(c.advance(5/fps,1/fps,1.63,false,true))hits++;
   assert.ok(Math.abs(c.bob)<=MAX_BOB&&Math.abs(c.roll)<=MAX_ROLL);
  }
  assert.equal(hits,6);
  reference??=c;
  assert.ok(Math.abs(c.bob-reference.bob)<1e-10&&Math.abs(c.roll-reference.roll)<1e-10);
 }
});
