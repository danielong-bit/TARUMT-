import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {campusVisitors,stops} from '../src/campus-visitors.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

test('Nailoong has embedded skin, colour texture and three valid bone motions',()=>{
 const b=readFileSync(new URL('../src/assets/nailoong.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');
 const g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(g.skins[0].joints.length,36);
 assert.ok(g.images[0].bufferView>=0);
 assert.deepEqual(g.animations.map(a=>a.name),['Idle','Laugh','Walk']);
 for(const a of g.animations)for(const channel of a.channels){
  assert.ok(g.nodes[channel.target.node]);
  const {input,output}=a.samplers[channel.sampler];
  assert.equal(g.accessors[input].count,g.accessors[output].count);
 }
});
test('students move their arms near the player, respect the life switch and release resources',()=>{
 const field=createSupportField({ground:()=>2});
 const mover=createVerticalMover({field,world:{left:-300,right:300,near:-300,far:300}});
 const scene=new T.Scene(),crowd=campusVisitors(T,scene,mover,false);
 for(const [name,x,z] of stops.slice(1)){
  const student=scene.getObjectByName(name);
  assert.equal(student.position.y,2);
  crowd.tick(2,.016,{x,y:2,z},true);
  assert.ok(student.visible);
  assert.ok(student.children[1].rotation.z<0);
 }
 crowd.tick(2,.016,{},false);assert.equal(scene.children[0].visible,false);
 crowd.dispose();assert.equal(scene.children.length,0);
});
