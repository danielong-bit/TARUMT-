import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusProfile as ground} from '../src/campus-height.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {wingTerrainMin,wingFoundation} from '../src/overview/wing-foundation.mjs';
import {terrainLevel} from '../src/overview/perimeter.mjs';
function terrain(lite){
 const w=1060,d=704,left=-500,top=-352;
 const g=new T.PlaneGeometry(w,d,lite?248:368,lite?164:244).rotateX(-Math.PI/2).translate(left+w/2,0,top+d/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));
 return new T.Mesh(g);
}
test('clipped triangle minima include rotated footprint edges and exact interior low vertices',()=>{
 const g=new T.PlaneGeometry(4,4,2,2).rotateX(-Math.PI/2),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,i===4?-2:3);
 const flat=new T.Mesh(g),wing={x:0,z:0,w:2,d:2,yaw:.64};
 assert.equal(wingTerrainMin(flat,wing),-2);
 const w={x:1.3,z:0,w:.4,d:.4,yaw:.3};const low=wingTerrainMin(flat,w);
 assert(low> -2&&low<3);
 assert.equal(wingFoundation(flat,wing,-1,3.2),null);
 const f=wingFoundation(flat,wing,4,3.2);assert.ok(f.previousAir>2&&f.bottom< -2&&f.top>.8);
});
for(const lite of [false,true])test('All closed aerial wings seat on actual '+(lite?'Lite':'Full')+' ground; visible height and footprint never shift',()=>{
 const mesh=terrain(lite),level=terrainLevel(mesh),found=[],wings=campusPlan().wings.filter(w=>w.name!=='TTSS');
 for(const w of wings){
  const base=ground(w.x,w.z),depth=w.roof==='library'?2.8:3.2,min=wingTerrainMin(mesh,w),foot=wingFoundation(mesh,w,base,depth);
  assert(Number.isFinite(min),w.name);
  const bottom=foot?foot.bottom:base-depth;
  assert(bottom<=min-.119,w.name+' underside is disconnected by '+(bottom-min));
  if(foot){assert(foot.top>base-depth&&foot.height>0);found.push({name:w.name,x:w.x,z:w.z,previousAir:foot.previousAir});}
  // Independent perimeter probes of the same rendered interpolation.
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw);
  for(const side of [-1,1])for(let i=0;i<=100;i++){
   const a=w.w*(i/100-.5),b=w.d/2*side;
   assert(bottom<=level(w.x+a*c+b*s,w.z-a*s+b*c)+1e-6);
   const u=w.w/2*side,v=w.d*(i/100-.5);
   assert(bottom<=level(w.x+u*c+v*s,w.z-u*s+v*c)+1e-6);
  }
 }
 for(const name of ['BLOCK X','DK E','Block V'])assert(found.some(v=>v.name===name&&v.previousAir>.7),name+' real grade gap not found');
 console.log(JSON.stringify({lite,total:wings.length,found}));
});
