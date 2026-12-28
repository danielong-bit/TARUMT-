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

test('5 FPS stair traversal and reversing match 60 FPS, with no motion after braking',()=>{
 const surfaces=Array.from({length:10},(_,i)=>({id:'step'+i,x:.25+i*.3,z:0,w:.3,d:1,y:.16*(i+1),stair:true}));
 const mover=createVerticalMover({field:createSupportField({surfaces})});
 const replay=fps=>{
  const walk=createManualWalk(mover),p={};
  assert(mover.place(p,{x:0,z:0}));
  for(let i=0;i<fps;i++)walk.advance(p,1000/fps,3.12,0,false);
  assert.equal(p.supportId,'step9');
  for(let i=0;i<fps;i++)walk.advance(p,1000/fps,-3.12,0,false);
  for(let i=0;i<fps;i++)walk.advance(p,1000/fps,0,0,false);
  assert.equal(p.supportId,'ground');
  assert(!walk.moving);
  const end=p.x;walk.advance(p,200,0,0,false);assert.equal(p.x,end);
  return p;
 };
 assert.deepEqual(replay(5),replay(60));
});

test('manual movement slides along a rotated wall without crossing it or a vehicle',()=>{
 const mover=createVerticalMover({field:createSupportField(),colliders:[{x:0,z:0,w:10,d:.1,yaw:Math.PI/4}]});
 const p={};assert(mover.place(p,{x:0,z:1}));
 for(let i=0;i<100;i++){
  mover.move(p,0,-.04,1/120,x=>x<=.7,true);
  assert((p.z+p.x)/Math.SQRT2>=.36-1e-8);
  assert(p.x<=.7);
 }
 assert(p.x>.65);
});
