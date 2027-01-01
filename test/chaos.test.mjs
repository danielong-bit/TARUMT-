import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {escort,escortPath} from '../src/sandbox/escort.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {atGate,checkpoint,gateV,gateU,warning} from '../src/sandbox/checkpoint.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';
import {gateAngle} from '../src/gate-alignment.mjs';
import {CharacterAdapter} from '../src/sandbox/characterAdapter.mjs';

function encounter(side=-1,hidden=false){
 const state=createSandbox(),field=createSupportField();
 const booth={...atGate(0,0),w:4.62,d:4.35,yaw:gateAngle};
 const mover=createVerticalMover({field,colliders:[booth]});
 const home=atGate(-1.65,3.55),guard=new Vector3(home.x,.089,home.z),events=[];
 const ai=checkpoint(state,hidden?{...mover,openSight:()=>false}:mover,guard,{
  phase:s=>events.push(s),approve:()=>events.push('approve'),shout:()=>{},escaped:()=>events.push('escape')
 });
 const player={y:0,...atGate(side*4,1)};
 const walk=v=>{Object.assign(player,atGate(side*4,v));ai.step(1/60,player);};
 const enter=()=>{walk(1);walk(.12);walk(-.03);};
 function advance(seconds){
  for(let f=0;f<seconds*60;f++){
   ai.step(1/60,player);
   assert.ok(mover.open(guard.x,0,guard.z));
  }
 }
 return {player,ai,events,enter,advance,walk,state,guard,mover,field};
}

for(const side of [-1,1])test('entry, safe release, repeat, wardrobe and approval on side '+side,()=>{
 const {player,ai,events,enter,advance,state}=encounter(side);
 for(let i=0;i<3;i++){
  enter();advance(5);
  assert.equal(ai.phase,'DRAG_OUT');
  assert.equal(state.player.offenseCount,i+1);
  ai.release(player);
  assert.ok(gateV(player)>7&&side*gateU(player)>3);
  advance(2);
 }
 assert.equal(new Set([0,1,2].map(warning)).size,3);
 state.player.outfit='compliant';enter();advance(4);
 assert.equal(events.at(-1),'approve');assert.equal(state.player.offenseCount,3);
});
test('no trigger on teleport, exit or through walls, no post for escape',()=>{
 const {ai,events,walk,enter,advance,state}=encounter(-1,true);
 walk(8);walk(-12);walk(2);assert.equal(events.length,0);
 enter();advance(6);assert.ok(events.includes('escape'));
 assert.equal(ai.phase,'PATROL');assert.equal(state.player.offenseCount,0);
});
test('held cutscene actions loop until explicitly released',()=>{
 const actor=new CharacterAdapter({role:'violator'});
 actor.play('Dragged',true);
 for(let n=0;n<190;n++)actor.update(.02);
 assert.equal(actor.animation.name,'Dragged');
 actor.play('Idle');actor.update(.3);assert.equal(actor.animation.name,'Idle');
 actor.dispose();
});

for(const side of [-1,1])test('one-second warning, walking catch and sprint escape '+side,()=>{
 for(const speed of [3.12,5]){
  const {enter,walk,guard,events,state}=encounter(side);
  const start=guard.clone();enter();
  for(let i=1;i<=660;i++){
   const before=guard.clone();
   walk(-speed*i/60);
   if(i<60)assert.equal(guard.distanceTo(start),0);
   if(events.includes('escape')||events.includes('DRAG_OUT'))break;
   assert.ok(guard.distanceTo(before)<.08);
  }
  assert.ok(events.includes(speed===5?'escape':'DRAG_OUT'),events.join(', '));
  assert.equal(state.player.offenseCount,Number(speed<5));
 }
});

test('escort crosses neither the booth nor its corner pillars',()=>{
 const {field,mover}=encounter(),out=new Vector3();
 for(const side of [-1,1])for(const u of [0,3.9,8.55,15]){
  const path=escortPath({...atGate(side*u,-24),y:0},side,field);
  for(let frame=0;frame<=200;frame++){
   path(frame/200,out);
   assert.ok(mover.open(out.x,0,out.z));
   assert.ok(Math.abs(gateU(out))<=6.16);
   assert.ok(Math.abs(gateU(out))>=3.84);
  }
 }
});

test('escort uses real time when simulation delta is clamped',()=>{
 const {field,player}=encounter(),guard=new CharacterAdapter(),avatar=new CharacterAdapter({role:'violator'});
 const camera=new PerspectiveCamera();
 let now=1200;
 const cut=escort(guard,avatar,field,()=>now);
 cut.begin(player,camera,-1);
 now+=1780;assert.equal(cut.step(.055,camera,false),false);
 assert.ok(Math.abs(cut.time-1.78)<.001);
 now+=2000;assert.equal(cut.step(.055,camera,false),true);
 assert.ok(!avatar.root.visible);
 cut.begin(player,camera,-1);assert.equal(cut.step(.01,camera,true),true);
 guard.dispose();avatar.dispose();
});
