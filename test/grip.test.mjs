import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial} from 'three';
import {crowdPalm,handModel} from '../src/sandbox/handModel.mjs';
import {studentScreen} from '../src/sandbox/studentScreen.mjs';

test('mirrored hands have finite geometry and consistent winding, one mesh per pose',()=>{
 const material=new MeshStandardMaterial();
 for(const pose of ['run','open','phone','grip']){
  const right=handModel(material,1,pose),left=handModel(material,-1,pose);
  assert.equal(right.children.length,0);
  const a=right.geometry.attributes,b=left.geometry.attributes;
  assert.ok(a.position.count<1300);
  for(let i=0;i<a.position.count;i++){
   assert.ok(Number.isFinite(a.position.getX(i)+a.position.getY(i)+a.position.getZ(i)));
   assert.ok(Math.abs(a.position.getX(i)+b.position.getX(i))<1e-6);
   assert.ok(Math.abs(a.normal.getX(i)+b.normal.getX(i))<1e-5);
   assert.ok(Math.abs(a.normal.getY(i)-b.normal.getY(i))<1e-5);
   if(pose==='phone'&&Math.abs(a.position.getX(i))<.04&&Math.abs(a.position.getY(i))<.089)
    // Finger pads may rest on top of the glass. The interior of the handset is solid.
    assert.ok(a.position.getZ(i)<-.006||a.position.getZ(i)>.0082,'hand should not pierce the display');
  }
  right.geometry.dispose();left.geometry.dispose();
 }
 material.dispose();
});

test('student menu routes to mock attendance, class timetable, facilities and lost property',()=>{
 const labels=[];
 const ctx={fillText:s=>labels.push(s),clearRect(){labels.length=0;},save(){},beginPath(){},roundRect(){},clip(){},fill(){},restore(){}};
 const app=studentScreen({getContext:()=>ctx},0,'Mei',9);
 app.draw(9);
 for(const [y,text] of [[238,'Class check-in'],[412,'Today’s schedule'],[629,'Library · Study Room'],[712,'Last seen near Gate 1']]){
  app.press(72,y);
  assert.ok(labels.includes(text),text);
  app.press(50,90);
  assert.ok(labels.includes('Today’s attendance'));
 }
});
test('NPC hand templates are independent indexed geometry for the forearm batch',()=>{
 const a=crowdPalm(1),b=crowdPalm(1);
 assert.notEqual(a.attributes.position.array,b.attributes.position.array);
 assert.equal(a.attributes.uv.count,a.attributes.position.count);
 assert.ok(a.index.count<2000);
 a.dispose();b.dispose();
});
