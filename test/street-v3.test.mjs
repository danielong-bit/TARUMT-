import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildStreet} from '../src/street.mjs';
import {buildGate} from '../src/gate.mjs';
import {moveOnGrid,openAt} from '../src/motion.mjs';
test('street connects both drives; the verge, hall and houses retain collision',()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),blocks=[],m=new T.MeshStandardMaterial(),shape=new T.BoxGeometry();
 const noop=()=>{};
 const api={scene,present,after,flat:noop,box:(x,y,z)=>{const o=new T.Mesh(shape,m);o.position.set(x,y,z);scene.add(o);return o;},mat:()=>m,block:(x,z,w,d)=>blocks.push({x,z,w,d}),sign:noop,canvasMat:()=>m,rng:()=>.43};
 buildStreet(T,api,-19.04,53.38);buildGate(T,api,-19.04,53.38);
 for(const x of [-23.5,-14.55]){const p={x,z:80};moveOnGrid(p,0,-34,blocks);assert.ok(p.z<46.001);}
 // The old sealed box is now a public court: keep testing solid fixtures.
 assert.ok(openAt(-39.84,58.88,blocks),'actual court floor');
 assert.ok(!openAt(-44.16,63.97,blocks),'side bleacher');
 assert.ok(!openAt(-44.79,53.13,blocks),'corner steel post');
 assert.ok(!openAt(-3.39,58.98,blocks));assert.ok(!openAt(-60.04,96.12,blocks));
 assert.ok(scene.children.some(o=>o.isInstancedMesh&&o.count===182));assert.ok(after.children.some(o=>o.isInstancedMesh&&o.count===85));
});
