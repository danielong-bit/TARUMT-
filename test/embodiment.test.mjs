import test from 'node:test';
import assert from 'node:assert/strict';
import {Bone} from 'three';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {gateFootprint} from '../src/sandbox/footprint.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';
import {createGait} from '../src/sandbox/body.mjs';
import {changeKit,outfits} from '../src/sandbox/kit.mjs';
import {handSockets} from '../src/sandbox/characterAdapter.mjs';
import {gateAngle,gateCenter,gatePoint} from '../src/gate-alignment.mjs';

test('wearing and holding ID are independent, with exactly one selected item',()=>{
 const {player:p}=createSandbox();
 assert.equal(p.outfit,'violator');assert.equal(outfits[p.outfit].shoes,'selipar');
 assert.equal(changeKit(p,'show'),false);
 changeKit(p,'id');changeKit(p,'show');assert.ok(p.showing);
 assert.equal(p.outfit,'violator');
 changeKit(p,'tea');assert.equal(p.held,'tea');assert.ok(!p.showing);
 changeKit(p,'away');assert.equal(p.held,null);
 changeKit(p,'outfit');assert.ok(outfits[p.outfit].lanyard);
 changeKit(p,'sprint');assert.ok(p.sprint);
 changeKit(p,'id');changeKit(p,'outfit');assert.equal(p.held,null);
});

test('local and Mixamo left/right grips use hand bones with forearm fallback',()=>{
 const left=new Bone(),right=new Bone();
 const sockets=handSockets(new Map([['lefthand',left],['rightforearm',right]]));
 assert.equal(sockets.left.parent,left);assert.equal(sockets.right.parent,right);
 assert.ok(sockets.right.position.y<0);
});

test('stride motion follows distance, eases to idle and respects reduced motion',()=>{
 const gait=createGait();
 for(let i=0;i<20;i++)gait.step(.016,.08,1.63,true,false,false);
 assert.ok(gait.weight>.9&&gait.run>.9);
 const before=gait.bob;assert.ok(Math.abs(before)>0);
 gait.step(.016,0,1.48,false,false,false);
 assert.ok(Math.abs(gait.bob)<Math.abs(before)&&gait.bob!==0);
 for(let i=0;i<45;i++)gait.step(.016,0,1.48,false,false,false);
 assert.equal(gait.weight,0);
 gait.step(.02,.03,.91,false,true,true);
 assert.ok(!gait.bob&&!gait.roll);
});

const field=createSupportField();
test('guard and call box stop a sprint, permit sliding and escape from overlap',()=>{
 const mover=createVerticalMover({field});
 const p={x:0,y:0,z:3,supportId:'ground'};
 const open=gateFootprint({x:0,y:0,z:0},{x:2,y:0,z:0});
 const move=(x,z)=>mover.move(p,x,z,.01,(x,y,z,h,n)=>open(p,x,y,z,n));
 move(0,-6);assert.ok(p.z>=.93&&p.z<1.031);
 move(.4,-.5);assert.ok(p.x>.25&&Math.hypot(p.x,p.z)>=.93);
 p.x=2;p.z=2;move(0,-5);assert.ok(p.z>=.515&&p.z<.62);
 p.z=.12;move(0,1);assert.ok(p.z>1);
});

test('diagonal wall and gate booth preserve tangent motion without penetration',()=>{
 for(const yaw of [gateAngle,0,Math.PI/4,-.93]){
  const [x,z]=gateCenter;
  const mover=createVerticalMover({field,colliders:[{x,z,w:4.62,d:4.35,yaw}]});
  const [px,pz]=gatePoint(x-1,z+2.49,yaw);
  const p={x:px,y:0,z:pz,supportId:'ground'};
  const c=Math.cos(yaw),s=Math.sin(yaw);
  mover.move(p,c-s,-s-c,.2);
  const [u,v]=gatePoint(p.x,p.z,-yaw);
  assert.ok(Math.abs(u-x)<.001);assert.ok(v-z>=2.485);
  mover.move(p,-s*7,-c*7,.2);
  assert.ok(gatePoint(p.x,p.z,-yaw)[1]-z>=2.485);
 }
});
