// Light/Full geometry test for the active Rimba west walk. These are
// listener weights inside an existing game canopy, not field recordings.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusPositionSound as sound} from '../src/campus-listener.mjs';
import {campusProfile as grade} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {rimbaWalk} from '../src/rimba-walk.mjs';
import {fitWestShelters} from '../src/west-covered.mjs';
import {mapRoad} from '../src/campus-packs/campus-road-plan.mjs';
import {westCover} from '../src/campus-packs/west-apron.mjs';
import {RIMBA_TILE as r} from '../src/rimba-footing.mjs';

for(const lite of [true,false])test('Rimba west: only sound beneath the pitched roof, through CPUS turn, lite='+lite,t=>{
 const scene=new T.Group(),cube=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
 const materials={roof:mat,concrete:new T.MeshBasicMaterial(),steel:new T.MeshBasicMaterial()};
 const api={scene,lite,block(){},box(x,y,z,w,h,d,m,angle=0){
  const q=new T.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(w,h,d);q.rotation.y=angle;scene.add(q);return q;
 }};
 rimbaWalk(T,api,materials);
 fitWestShelters(api,materials,mapRoad);
 gradeLegacyScene(T,{roots:[scene],grade,lite,makeGround:false});scene.updateMatrixWorld(true);
 const west=scene.children.filter(o=>o.name==='Rimba walk / roof');
 const both=west.concat(scene.children.filter(o=>o.name==='CPUS north / roof'));
 assert.equal(west.length,3);
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,3.6);
 const under=(x,z,meshes)=>{ray.ray.origin.set(x,grade(x,z)+1.68,z);return ray.intersectObjects(meshes).length>0;};
 let covered=0,turn=0,probes=0;
 for(const era of [0,1]){
  for(const x of [-121.07,-120.36,-120.07])for(let z=1.92;z<25.21;z+=.091){
   assert(under(x,z,west));const q=sound(x,z,0,era,-285,-78);
   assert(q.roof>.99&&q.surface==='roofed-concrete','exposed walk '+[x,z]);covered++;
  }
  for(const z of [24.31,24.82,25.1]){
   let previous=1;
   for(let x=-124.4;x< -120.35;x+=.012){
    const q=sound(x,z,0,era,-285,-78);
    assert(under(x,z,both)&&q.roof>.78&&Math.abs(previous-q.roof)<.06&&q.surface==='roofed-concrete','open seam '+[x,z,q.roof,q.surface]);
    previous=q.roof;turn++;
   }
  }
 }
 // Probe both sides of the outline and exclude the nearby raised apron
 // and west/middle tread even where they run just below the eave edge.
 for(let x=-122.64;x< -118;x+=.073)for(let z=1.137;z<25.96;z+=.089){
  const q=sound(x,z,0,1,-285,-78),base=westCover(x,z);
  const apron=x>=r.left-r.lip&&z>=r.top-r.lip&&z<=r.bottom+r.tread+r.gravel+r.edge;
  if(apron||!under(x,z,west))assert.equal(q.roof,base,'roof spill '+[x,z]);probes++;
 }
 t.diagnostic(covered+' protected positions; '+turn+' across CPUS join; '+probes+' footprint probes');
});
