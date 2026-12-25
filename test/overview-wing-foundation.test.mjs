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
import {ttssFacade} from '../src/overview/landmarks.mjs';
import {libraryFront} from '../src/overview/library-terrace.mjs';
import {busBayFrame,busBayOffsets} from '../src/bus-bays.mjs';
for(const lite of [false,true])test('Special aerial TTSS solid members, Library canopy columns and bus bay legs already meet ground, '+(lite?'Lite':'Full'),()=>{
 const mesh=terrain(lite);let checked=0;
 for(const w of campusPlan().wings.filter(w=>w.roof==='library'||w.name==='TTSS')){
  const base=ground(w.x,w.z),c=Math.cos(w.yaw),s=Math.sin(w.yaw);
  const pos=(a,b,k)=>[w.x+a*c+k*s,base+b,w.z-a*s+k*c];
  const part=(a,b,k,l,m,n)=>{
   const [x,y,z]=pos(a,b,k),bottom=y-m/2;
   const pole=w.roof==='library'&&l<.2&&n<.2&&m>2&&m<3;
   const solid=w.name==='TTSS'&&bottom-base<.15&&m>3;
   if(!pole&&!solid)return;
   const low=wingTerrainMin(mesh,{x,z,w:l,d:n,yaw:w.yaw});
   assert(Number.isFinite(low));assert(bottom-low<.03,w.name+' intended structural base floats');checked++;
  };
  w.name==='TTSS'?ttssFacade(part,pos,()=>{},w.h):libraryFront(part,w.w,w.d,w.h,w.facade);
 }
 for(const offset of busBayOffsets){const [x,z]=busBayFrame(0,offset),y=ground(x,z);
  for(const side of [-1,1]){
   const low=wingTerrainMin(mesh,{x:x+side*1.43,z,w:.14,d:.14,yaw:0});
   assert(Number.isFinite(low)&&y-.26-low<.03,'bus bay leg floats');checked++;
  }
 }
 assert(checked>=20);console.log('Special member bases sampled:',checked);
});
