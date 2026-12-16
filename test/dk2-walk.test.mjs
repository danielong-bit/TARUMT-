// Exercise the actual joined teaching court and its V7 walk-height path.
// Source evidence establishes a representative room, not a survey of DK 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {createGuideTravel} from '../src/guide-travel.mjs';
import {clearPath} from '../scripts/gate-transits.mjs';

const X=-160.0006,Z=-27.1846,base=campusProfile(X,Z),close=(a,b,e=1e-5)=>Math.abs(a-b)<e;
const position=([x,z])=>[X+x,Z+z];
const tiers=Array.from({length:6},(_,i)=>'dk2-step-'+(i+1));
function build(lite){
 const blocks=[],surfaces=[],group=()=>new T.Group();
 const api={lite,highRelief:true,scene:group(),present:group(),after:group(),
   block(x,z,w,d,yaw=0,spec={}){blocks.push({x,z,w,d,yaw,...spec});},
   support(s){surfaces.push({...s,y:s.y+campusProfile(...s.gradeAnchor)});}
 };
 const data=installTeachingCourts(T,api);
 gradeLegacyScene(T,{roots:[api.scene,api.present,api.after],grade:campusProfile,makeGround:false,lite});
 api.scene.updateMatrixWorld(true);
 const mesh=data.meshes.filter(o=>o.name.startsWith('DK 2 ·'));
 const field=createSupportField({surfaces,ground:campusGroundHeight});
 return {data,mesh,blocks,surfaces:surfaces.filter(s=>s.id.startsWith('dk2-')),field,
  mover:createVerticalMover({field,colliders:blocks,world:worldV7})};
}
const full=build(false),lite=build(true);
test('DK2 remains illustrative, light and full have the same doors, risers and seat contacts',()=>{
 const zone=full.data.zones.find(z=>z.id==='teaching-dk-rep');
 assert.match(zone.displayName,/representative/i);assert.equal(zone.status,'map-only');
 assert.equal(full.surfaces.length,10);
 assert.deepEqual(full.surfaces,lite.surfaces);assert.deepEqual(full.blocks,lite.blocks);
 for(const {mesh,surfaces} of [full,lite]){
   assert.equal(mesh.find(m=>m.name.endsWith('/ Molded seat shell')).count,40);
   assert.ok(mesh.length<=17);
   for(const o of mesh){
     assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
     if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
   }
   // Compare each floor directly to the top faces after V7 grade registration.
   const decks=mesh.filter(o=>o.name.endsWith('/ tile')||o.name.endsWith('/ stone'));
   for(const s of surfaces){
     for(const [u,v] of [[0,0],[-.28,0],[.28,0],[0,-.29],[0,.29]]){
       const x=s.x+u*s.w,z=s.z+v*s.d;
       const ray=new T.Raycaster(new T.Vector3(x,s.y+.048,z),new T.Vector3(0,-1,0),0,.099);
       const hits=ray.intersectObjects(decks,false);
       assert.ok(hits.some(h=>close(h.point.y,s.y,.0011)),s.id+' height mismatch '+x+' '+z);
     }
   }
 }
});

test('both entrances, each tier in both directions, rear landing, cross-aisle and unchanged Red Bricks path',t=>{
 const fixtures=JSON.parse(readFileSync(new URL('./teaching-walks.json',import.meta.url))).walks;
 const legacy=fixtures.filter(w=>w.id==='g-to-dk'||w.id==='dk-representative');
 const paths=[
  ['north climb','ground','dk2-landing',[[2.52,-5.4],[2.52,0],[-3.93,0],[-3.93,2.78]],true],
  ['south climb','ground','dk2-landing',[[2.52,4.85],[2.52,0],[-3.93,0],[-3.93,-2.78]],true],
  ['front doors','ground','ground',[[2.52,-5.4],[2.52,4.85]]],
  ['cross aisle','dk2-front','dk2-front',[[-.47,-2.78],[-.47,2.78]]],
  ['high landing','dk2-landing','dk2-landing',[[-3.93,2.78],[-3.93,-2.78]]]
 ];
 let runs=0,samples=0,largest=0;
 for(const {mover,blocks} of [full,lite]){
   for(const w of legacy)assert.ok(clearPath(w.points,blocks).pass,w.id+' no longer clear');
   for(const [name,start,end,raw,climb] of paths)
    for(const low of [false,true])for(const back of [false,true])
    for(const [dx,dz] of [[0,0],[-.16,0],[.16,0],[0,-.16],[0,.16]]){
     const path=(back?[...raw].reverse():raw).map(position);
     const p={bodyHeight:low?1.18:1.76};
     assert.ok(mover.place(p,{x:path[0][0]+dx,z:path[0][1]+dz,id:back?end:start}),name);
     const trail=[p.supportId];
     for(const [x,z] of path.slice(1)){
       const vx=x+dx-p.x,vz=z+dz-p.z,n=Math.ceil(Math.hypot(vx,vz)/.083);
       for(let i=0;i<n;i++){
         const prev=p.y;mover.move(p,vx/n,vz/n);samples++;
         largest=Math.max(largest,Math.abs(p.y-prev));
         if(p.supportId!==trail.at(-1))trail.push(p.supportId);
         assert.ok(close(p.x,x+dx-vx*(n-1-i)/n)&&close(p.z,z+dz-vz*(n-1-i)/n),name+' wall slide');
       }
     }
     assert.equal(p.supportId,back?start:end,name);
     if(climb){
       assert.deepEqual(trail.filter(s=>tiers.includes(s)),back?[...tiers].reverse():tiers,name);
       assert.ok(trail.includes(name.startsWith('north')?'dk2-north':'dk2-south'));
       assert.equal(trail.filter(s=>s==='ground').length,1,'no fallback to hidden terrain in room');
       if(!back)assert.ok(close(p.y,base+.82));
     }
     runs++;
    }
 }
 assert.equal(runs,200);assert.ok(largest<.137);
 t.diagnostic(runs+' routes / '+samples+' measured substeps / highest '+largest.toFixed(4));
});

test('solid seats, wall, boards; optional front-aisle map landing survives pad and stride checks',()=>{
 for(const {mover} of [full,lite]){
   for(const [x,z] of [[-160,-25.9],[-161.42,-29.1],[-155.90,-25.17],[-158.86,-30.88],[-164.59,-27.18]]){
     assert.equal(mover.open(x,base+.82,z),false,'expected a solid: '+x+', '+z);
   }
   const p={};assert.ok(mover.place(p,{x:X+2.52,z:Z+5.14,id:'ground'}));
   const node={key:'dk2',label:'DK 2 · Lecture room',site:'DK 1–8',detail:'Representative lecture room',
     x:X+2.52,z:Z,supportId:'dk2-front',yaw:Math.PI/2,pitch:.028};
   const g=createGuideTravel({nodes:[node],player:p,mover,readView:()=>({yaw:0,pitch:0})});
   assert.ok(g.ready(node.key));
   const pad={};assert.ok(mover.place(pad,{x:node.x,z:node.z,id:node.supportId}));
   for(const dx of [-.8,.8])mover.move(pad,dx,0);
   assert.equal(pad.supportId,node.supportId);
   assert.ok(close(pad.x,node.x)&&close(pad.z,node.z));
 }
});
