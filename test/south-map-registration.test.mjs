import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {map} from '../src/world.mjs';
import {installGateCourt,installSouthCourts,southCourtFootprints} from '../src/south-courts.mjs';

test('official South Courts topology matches the five acrylic meshes, without moving their structural approaches', () => {
 const a = {scene:new T.Group(),present:new T.Group(),after:new T.Group(),highRelief:true,lite:false,block(){},canvasMat(){return null;}};
 installSouthCourts(T,a,map);installGateCourt(T,a,0,0);
 a.scene.updateMatrixWorld(true);
 const quads=[];
 for(const mesh of a.scene.children.filter(m=>m.name.includes('/ acrylic /'))){
  const pos=mesh.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i+=4){
   const box=new T.Box3().setFromPoints([0,1,2,3].map(j=>mesh.localToWorld(new T.Vector3().fromBufferAttribute(pos,i+j))));
   quads.push({x:(box.min.x+box.max.x)/2,z:(box.min.z+box.max.z)/2,width:box.max.x-box.min.x,depth:box.max.z-box.min.z});
  }
 }
 const expected=southCourtFootprints(map);
 assert.equal(quads.length,5);
 for(const part of expected){
  const matches=quads.filter(q=>['x','z','width','depth'].every(k=>Math.abs(q[k]-part[k]) < 1e-5));
  assert.equal(matches.length,1,part.id+' must have one and only one matching rendered playing deck');
 }
 const [west,north,south,half,east]=expected;
 // The supplied July 2026 PDF p.1 depicts identical volleyball rectangles at
 // (438.92,592.22) and (438.92,640.14), 29.20 x 41.81 page points each.
 assert.equal(north.x,south.x);assert.equal(north.width,south.width);assert.equal(north.depth,south.depth);
 assert.ok(north.z + north.depth/2 < south.z - south.depth/2,'real inter-court aisle');
 assert.ok(south.slabDepth > south.depth,'south run-off left in place for existing routes/roof');
 assert.ok(west.x < north.x && north.x < east.x && north.z < east.z && east.z < west.z && west.z < south.z);
 assert.ok(half.x < north.x && half.z-half.depth/2 > west.z+west.depth/2,'outdoor half court beyond west full court');
 assert.ok(map(497,862)[0] < half.x && east.x < map(669,782)[0], 'bus bays west, Gate 1 east');
});
