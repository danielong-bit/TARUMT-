import test from 'node:test';
import assert from 'node:assert/strict';
import {createManualWalk} from '../src/manual-walk.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';

function setup(colliders=[]){
 const mover=createVerticalMover({field:createSupportField(),colliders});
 const p={};
 assert.ok(mover.place(p,{x:0,z:0}));
 return {walk:createManualWalk(mover),p};
}

test('ten seconds of manual walking cover the same distance from 10 to 144 FPS',()=>{
 let reference;
 for(const fps of [60,30,20,15,10,37,90,144]){
  const {walk,p}=setup();
  let duration=0;
  for(let i=0;i<10*fps;i++)duration+=walk.advance(p,1000/fps,0,-3.12,false);
  reference??=p.z;
  assert.ok(Math.abs(duration-10)<1e-8);
  assert.ok(Math.abs(p.z+31.02)<.01);
  assert.equal(p.z,reference, fps+' FPS');
 }
});

test('sprinting at 10 FPS stops short of a thin wall even on long frames',()=>{
 const {walk,p}=setup([{x:0,z:-1,w:4,d:.01}]);
 for(const ms of [100,150,100,3000])walk.advance(p,ms,0,-5,true);
 assert.ok(p.z>=-.685&&p.z<-.64);
});

test('stalls are bounded and clearing input removes momentum and partial ticks',()=>{
 let count=0;
 const walk=createManualWalk({move(p,x,z,dt){
  assert.equal(dt,1/120);
  assert.ok(Math.abs(x)<=5/120);
  count++;
 }});
 assert.equal(walk.advance({},6000,5,0,false),.15);
 assert.equal(count,18);
 assert.ok(walk.moving);
 walk.advance({},6,5,0,false);
 walk.reset();
 assert.ok(!walk.moving);
 assert.equal(walk.advance({},6,0,0,false),0);
 assert.equal(count,18);
});
