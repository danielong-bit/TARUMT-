import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,PerspectiveCamera,Vector3} from 'three';
import {frameWitness,sightTest} from '../src/sandbox/witnessFrame.mjs';
import {polish} from '../src/sandbox/witness.mjs';
import {CharacterAdapter} from '../src/sandbox/characterAdapter.mjs';
import {atGate} from '../src/sandbox/checkpoint.mjs';
import {gateAngle} from '../src/gate-alignment.mjs';
import {escort} from '../src/sandbox/escort.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

function bystander(u,v){
 const student=new Group(),p=atGate(u,v);
 student.position.set(p.x,.09,p.z);student.scale.setScalar(.97);
 return student;
}
const field=createSupportField();
const colliders=[{...atGate(0,0),w:4.62,d:4.35,yaw:gateAngle}];
for(const u of [-8.71,8.71])for(const v of [-1.57,1.57])
 colliders.push({...atGate(u,v),w:.22,d:.22,yaw:gateAngle});
const clear=sightTest(createVerticalMover({field,colliders}));
const witnesses=[-1,1].flatMap(side=>[bystander(side*7.54,5.5),bystander(side*10.42,12.52)]);

test('witness rays reject gate solids and moving meshes between lens and player',()=>{
 const at=(u,v)=>bystander(u,v).position.setY(1.4);
 assert.equal(clear(at(-5,0),at(5,0)),false);
 assert.equal(clear(at(7,1.57),at(10,1.57)),false);
 assert.equal(clear(at(-4,3),at(-4,-5)),true);
 const tree=new Mesh(new BoxGeometry(.4,4,.4));
 tree.position.copy(at(-4,0));tree.updateMatrixWorld();
 const ray=sightTest(null,[tree]);
 assert.equal(ray(at(-4,3),at(-4,-5)),false);
 assert.equal(ray(at(-4,3),at(-4,1)),true);
 tree.material.dispose();tree.geometry.dispose();
});
for(const side of [-1,1])test('portrait fit includes guard, lifted feet and shorts, gate side '+side,()=>{
 const guard=new CharacterAdapter(),avatar=new CharacterAdapter({role:'violator'});
 const camera=new PerspectiveCamera(37,.8,.07,68);
 let ms=0;
 const cut=escort(guard,avatar,field,()=>ms);
 for(const v of [-1,-4.5,-11,-22]){
  cut.begin({...atGate(side*4.5,v),y:0},camera,side);
  for(let i=0;i<65;i++){
   guard.update(.016);ms+=16;cut.step(.016,camera,false);
  }
  for(const roll of [0,.999]){
   const who=frameWitness(camera,witnesses,avatar.root,guard.root,null,clear,()=>roll);
   assert.ok(who,'no framing at '+v);
   assert.ok(camera.fov>=35&&camera.fov<=40);
   const delta=camera.position.clone().sub(avatar.root.position);
   assert.ok(Math.hypot(delta.x,delta.z)>=3.49&&Math.hypot(delta.x,delta.z)<=6.51);
   const points=[avatar.root.getObjectByName('Hips').getWorldPosition(new Vector3())];
   for(const name of ['LeftLeg','RightLeg'])points.push(avatar.root.getObjectByName(name).localToWorld(new Vector3(0,-.46,.12)));
   for(const sign of [-1,1])for(const [x,y,z] of [[.36,1.4,.08],[.16,1.85,.1],[.2,.04,.22]])
    points.push(guard.root.localToWorld(new Vector3(sign*x,y,z)));
   for(const p of points){
    p.project(camera);assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))<.94);
   }
  }
 }
 avatar.dispose();guard.dispose();
});
test('blocked observer is replaced, all blocked returns no frame and polish preserves alpha',()=>{
 const a=new Group(),b=new Group(),subject=new Group(),other=new Group();
 a.position.set(-1,0,4);b.position.set(1,0,4);other.position.x=.7;
 const take=clear=>frameWitness(new PerspectiveCamera(37,.8,.07,68),[a,b],subject,other,'bin',clear);
 assert.equal(take((eye,target,observer)=>observer===b),b);
 assert.equal(take(()=>false),null);
 const data=new Uint8ClampedArray([180,90,65,255,120,120,120,255]);
 polish({data},()=>.5);
 assert.ok(data[0]>180&&data[2]<65);
 assert.deepEqual([...data.slice(3)],[255,120,120,120,255]);
});
