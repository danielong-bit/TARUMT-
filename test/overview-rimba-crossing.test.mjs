import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {CROSSING_PORTAL,installYumRimbaCrossing} from '../src/yum-rimba-crossing.mjs';
import {cCross,tile} from '../src/block-l/placement.mjs';
import {campusProfile as grade,campusSiteHeight} from '../src/campus-height.mjs';
import {rimbaCrossingOverview} from '../src/overview/rimba-crossing.mjs';
const tol=1e-8,near=(a,b)=>Math.abs(a-b)<tol;
const dimensions=o=>[o.position.x,o.position.y,o.position.z,o.geometry.parameters.width,o.geometry.parameters.height,o.geometry.parameters.depth,o.material.color.getHexString()];

test('one aerial high crossing canopy and four existing continuous support anchors match the walking oracle',()=>{
 const scene=new T.Group(),colliders=[];
 const result=installYumRimbaCrossing(T,{scene,lite:false,block:(...q)=>colliders.push(q)},grade);
 const rows=[];rimbaCrossingOverview((...r)=>rows.push(r),grade);
 const walk=[];scene.traverse(o=>{if(o.geometry?.type==='BoxGeometry'&&!o.isInstancedMesh)walk.push(dimensions(o));});
 assert.equal(rows.length,21);
 assert.equal(colliders.length,3);
 const matches=r=>walk.some(a=>r.slice(0,6).every((v,i)=>near(v,a[i]))&&r[6].slice(1)===a[6]);
 // All high roof plates, fascia and beams; the two west lower columns/feet,
 // all four high extensions and extra foot match actual walking geometry.
 for(const [i,r] of rows.entries()){
  if(i===14||i===15)continue; // lower east support belongs to separate Block L kit
  assert(matches(r),'aerial box mismatch '+JSON.stringify(r));
 }
 const {west,east,north,south,clearance}=CROSSING_PORTAL;
 const y=grade(...cCross)+clearance;
 assert.equal(result.portal.underside,y);
 assert(rows.every(r=>r.slice(0,6).every(Number.isFinite)&&r.slice(3,6).every(n=>n>0)));
 assert.equal(rows.filter(r=>near(r[3],east-west)&&near(r[4],.12)&&near(r[5],south-north)).length,1);
 const posts=rows.filter(r=>near(r[3],.108)&&near(r[5],.108));
 assert.equal(posts.length,4);assert(posts.every(r=>near(r[1]+r[4]/2,y-.08)));
 const eastBase=campusSiteHeight('yum-c-landing')+tile;
 assert(near(rows[14][1]-rows[14][4]/2,eastBase));
 assert(near(posts.find(r=>near(r[0],-67.97)&&near(r[2],2.11))[1]-posts.find(r=>near(r[0],-67.97)&&near(r[2],2.11))[4]/2,eastBase+2.8));
});
