import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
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
 return {player,ai,events,enter,advance,walk,state};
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
