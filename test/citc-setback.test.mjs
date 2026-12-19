import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { citcInset, CITC_SETBACK } from '../src/citc-setback.mjs';
import { installArrivalBlocks } from '../src/campus-packs/campus-arrivals.mjs';
import { campusProfile, campusGroundHeight, worldV7 } from '../src/campus-height.mjs';
import { guideArrivals } from '../src/guide-travel.mjs';
import { createSupportField,createVerticalMover } from '../src/vertical-motion.mjs';
function snapshot(lite,citcSetback){
 const scene=new T.Group(),c=[],s=[];
 const {built,zones}=installArrivalBlocks(T,{scene,lite,gate2Street:true,citcSetback,support(p){s.push(p);},block(x,z,w,d,yaw=0,span={}){c.push({x,z,w,d,yaw,...span});}});
 const height=o=>campusProfile(...(o.gradeAnchor??[o.x,o.z]));
 const field=createSupportField({ground:campusGroundHeight,surfaces:s.map(p=>({...p,y:p.y+height(p)}))});
 const mover=createVerticalMover({field,world:worldV7,colliders:c.map(o=>o.minY==null?o:{...o,minY:o.minY+height(o),maxY:o.maxY+height(o)})});
 return {built,zones,s,c,mover,scene};
}
for(const lite of [true,false])test('Setback keeps CITC floors, structure, entrance & map stops in one frame; Lite='+lite,()=>{
 const old=snapshot(lite,false),next=snapshot(lite,true),[before,after]=[old.built[2],next.built[2]];
 assert.deepEqual(next.built.slice(0,2).map(x=>x.anchor),old.built.slice(0,2).map(x=>x.anchor));
 assert.deepEqual(after.anchor,citcInset(...before.anchor));
 assert(after.world(0,36.37)[0]<-92.6,'outer roof remains clear of the Gate 2 transit axis');
 assert.equal(next.s.length,old.s.length);
 for(let i=0;i<next.s.length;i++){
  const a=old.s[i],b=next.s[i];assert.deepEqual(b.gradeAnchor,after.anchor);
  assert(citcInset(a.x,a.z).every((x,i)=>Math.abs(x-[b.x,b.z][i])<1e-9));
 }
 assert.equal(after.collision.length,before.collision.length);
 for(let i=0;i<after.collision.length;i++){
  const a=before.collision[i],b=after.collision[i];
  assert(citcInset(a.x,a.z).every((x,i)=>Math.abs(x-[b.x,b.z][i])<1e-9));
 }
 const nodes=guideArrivals({citcSetback:true,citc:{id:'citc-east-gallery',x:-109.74,z:122.09,yaw:Math.PI/2,pitch:-.19}});
 for(const k of ['citc','citc-atrium','citc-gallery']){
  const n=nodes.find(x=>x.key===k);assert(n);
  assert(next.mover.place({bodyHeight:1.76},{x:n.x,z:n.z,id:n.supportId}),k);
 }
 const way=[[ -92.6,120],[-95.5,120],...[[2.74,23.62],[2.74,15.42],[1.77,15.42],[1.77,10.1],[.65,10.1]].map(p=>after.world(...p))];
 const player={bodyHeight:1.76};assert(next.mover.place(player,{x:way[0][0],z:way[0][1],id:'ground'}));
 for(const path of [way,[...way].reverse()]){
  for(let i=1;i<path.length;i++){
   const [ax,az]=path[i-1],[bx,bz]=path[i],N=Math.ceil(Math.hypot(bx-ax,bz-az)/.08);
   for(let j=1;j<=N;j++){
    const x=ax+(bx-ax)*j/N,z=az+(bz-az)*j/N;
    next.mover.move(player,x-player.x,z-player.z);
    assert(Math.hypot(player.x-x,player.z-z)<.006,[x,z,player.supportId].join(','));
   }
  }
  assert.equal(player.supportId,path===way?'citc-ground':'ground');
 }
 assert.deepEqual(CITC_SETBACK,{x:-5.6,z:-2.4});
});

for (const lite of [true,false]) test('CITC drive canopy has glazed entrance panels and a solid outer roof, lite='+lite,()=>{
 const {built,scene}=snapshot(lite,true);
 const roof=scene.getObjectByName('Arrival · arrival-citc / structure');
 assert(roof);
 scene.updateMatrixWorld(true);
 const opaque=roof.children.filter(o=>!o.material.transparent);
 const glass=roof.children.filter(o=>o.material.transparent && o.material.name.includes('laminated'));
 const ray=new T.Raycaster(),up=new T.Vector3(0,1,0);
 for(const u of [-5.24,-1.24,2.14,4.74,8.24,10.64])for(const v of [26.3,28.5,30.3,32.25]){
  const [x,z]=built[2].world(u,v);
  ray.set(new T.Vector3(x,4.91,z),up);
  if (u>0 && v<28.78) {
   const pane=ray.intersectObjects(glass,false)[0];
   assert(pane && pane.point.y>5.48 && pane.point.y<5.54,[u,v,'missing canopy pane'].join(' '));
   assert(!ray.intersectObjects(opaque,false).some(hit=>hit.point.y<5.55),'blocked skylight');
  } else {
   const hit=ray.intersectObjects(opaque,false)[0];
   assert(hit && hit.point.y<5.22,[u,v,'gap under solid roof'].join(' '));
  }
 }
});
