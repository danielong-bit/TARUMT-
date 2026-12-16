import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {vtarFrontage,VTAR_ORIGIN} from '../src/campus-packs/vtar-frontage.mjs';
import {installCampusInfill} from '../src/campus-packs/campus-infill.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';
import {VTAR_VIEW} from '../src/vtar-visit.mjs';
import {GATE7_VIEW} from '../src/east-gate7-entry.mjs';
import {campusGroundHeight,campusProfile,worldV7,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {eastMeshProbe} from './east-mesh-probe.mjs';
import {readFileSync} from 'node:fs';

const map=(x,z)=>[(x-725)*.34,(z-625)*.34];
const [cx,cz]=map(...VTAR_ORIGIN);
const near=(a,b,t=.0001)=>assert(Math.abs(a-b)<t,a+' != '+b);
const old=JSON.parse(readFileSync(new URL('../docs/V7-location-and-teleport.json',import.meta.url),'utf8')).points.find(p=>p.code==='VTAR');
const photoApproach=old.approach.gamePathXZ;
const route=JSON.parse(readFileSync(new URL('./vtar-walks.json',import.meta.url),'utf8')).walks[0].points;
const datum=campusProfile(cx+.50,cz+2.21);
const calls=[];
const recorder={};
for(const name of ['slab','block','put','cylinder','pane','beam'])recorder[name]=(...args)=>calls.push([name,...args]);
test('VTAR: 2023 and 2026 entrance geometry, unchanged July-diagram footprint and six collision zones',()=>{
 vtarFrontage(recorder);
 assert.deepEqual(VTAR_ORIGIN,[1289.5,788.6,0]);
 assert.deepEqual(calls.filter(([id])=>id==='block').map(([, ...args])=>args),[
  [0,0,32.47,6.41],[-13.41,7.84,5.61,9.27],[-4.19,3.84,.39,.39],[-4.19,7.119,.39,.39],[5.19,3.84,.39,.39],[5.19,7.119,.39,.39]
 ]);
 const slab=calls.find(([id])=>id==='slab');
 assert.deepEqual(slab,['slab',0,.54,34.06,9.44,'#aea795',.079]);
 const panes=calls.filter(([id])=>id==='pane');
 assert.equal(panes.filter(([,u,y,z,w,h])=>u<-4&&z>3&&h>=2.70).length,3);
 const roof=calls.filter(([id,x,y,z,w,h,d,hex])=>id==='put'&&hex==='#d9cc9c');
 assert.equal(roof.length,9);assert(roof.every(i=>i[3]>5&&i[5]<.08&&i[6]>4));
 const letters=calls.filter(([id,x,y,z,w,h,d,hex])=>id==='put'&&(hex==='#29588b'||hex==='#a23830'));
 assert(letters.some(x=>x[7]==='#a23830')&&letters.some(x=>x[7]==='#29588b'));
 assert(letters.every(([,x,y,z])=>y>4.15&&y<6&&z>3));
 assert(calls.filter(([id])=>id==='put').every(([,x,y,z,w,h])=>y+h/2<6.25),
  'unsupported third storey or tall stock shell above canopy');
});
function create(lite){
 const scene=new T.Group(),colliders=[],surfaces=[],mats=new Map(),geo=new T.BoxGeometry();
 const api={lite,highRelief:true,scene,after:new T.Group(),present:new T.Group(),
  block:(x,z,w,d,yaw=0,opts={})=>colliders.push({x,z,w,d,yaw,...opts}),
  support:q=>surfaces.push({...q}),sign:()=>{},
  mat:(name,color)=>{let m=mats.get(name+color);if(!m){m=new T.MeshStandardMaterial({name,color});mats.set(name+color,m);}return m;},
  box(x,y,z,w,h,d,material,ang=0){const q=new T.Mesh(geo,material);q.position.set(x,y,z);q.scale.set(w,h,d);q.rotation.y=ang;scene.add(q);return q;}
 };
 installCampusInfill(T,api,{map,lite,dem:true});
 installCampusRoads(T,api,{recurveMalinja:true,arcade:true});
 gradeLegacyScene(T,{roots:[scene],grade:campusProfile,lite});
 for(const c of colliders){
  const y=campusProfile(...(c.gradeAnchor??[c.x,c.z]));
  if(c.minY!==undefined)c.minY+=y;if(c.maxY!==undefined)c.maxY+=y;
 }
 for(const s of surfaces)s.y+=campusProfile(...s.gradeAnchor);
 scene.add(makeCampusGround(T,campusProfile,{step:lite?5:3.5,refineRects:groundGradeRefinements}));
 const field=createSupportField({ground:campusGroundHeight,surfaces});
 return {scene,mover:createVerticalMover({field,colliders,world:worldV7}),mesh:eastMeshProbe(scene,{west:183,east:231,north:53,south:79})};
}
test('VTAR: opt-in exterior G arrival stands on ground, faces entrance and returns exact prior pose',t=>{
 assert.equal(guideArrivals().some(n=>n.key==='vtar-front'),false);
 assert.equal(guideArrivals({vtar:{...VTAR_VIEW,supportId:'interior'}}).some(n=>n.key==='vtar-front'),false);
 const nodes=guideArrivals({gate7:GATE7_VIEW,vtar:VTAR_VIEW});
 const p={},vtar=nodes.find(n=>n.key==='vtar-front'),g=nodes.find(n=>n.key==='gate-7');
 const [px,pz]=VTAR_VIEW.p;
 assert.deepEqual([vtar.x,vtar.z,vtar.supportId],[px,pz,'ground']);
 assert.deepEqual(route.slice(1,4),photoApproach.slice(-4,-1));assert.deepEqual(route[4],VTAR_VIEW.p);
 assert.deepEqual(route[5],photoApproach.at(-2));assert.deepEqual(route[6],photoApproach.at(-1));
 assert.equal(vtar.site,'VTAR');near(vtar.yaw,Math.atan2(px-cx-.5,pz-cz-3.2),.00001);
 for(const lite of [true,false]){
  const {mover,mesh,scene}=create(lite);
  assert(mover.place(p,{x:g.x,z:g.z,id:g.supportId}));const start={...p};
  const travel=createGuideTravel({mover,player:p,nodes,readView:()=>({yaw:g.yaw,pitch:g.pitch})});
  assert(travel.ready('vtar-front'));const jumped=travel.jump('vtar-front');assert(jumped);near(p.x,px);near(p.z,pz);
  assert(mover.place({},{x:px,z:pz,id:'ground'}));
  assert.equal(scene.children.filter(o=>o.name.startsWith('VTAR ·')).length,3);
  for(const z of [4.1,5.24,6.5,7.37,9.3,12,16.3,20.7])for(const u of [-3.5,.5,4.4]){
   const x=cx+u,v=cz+z;
   const fitted=mesh.at(x,v).find(hit=>hit.name==='VTAR · fitted forecourt paving');
   assert(fitted&&fitted.y-campusGroundHeight(x,v)>.013&&fitted.y-campusGroundHeight(x,v)<.087,'Paving floats, buries or gaps: '+[u,z,fitted?.y]);
  }
  const glass=scene.getObjectByName('Campus / infill glass'),m=new T.Matrix4(),jambs=[];
  for(const [i,path] of (glass.userData.instanceGradePads??[]).entries()){
   if(path?.[0]!==cx||path?.[1]!==cz)continue;
   glass.getMatrixAt(i,m);const e=m.elements;
   if(e[12]<cx-4&&e[14]>cz+3&&e[14]<cz+3.45)jambs.push(e[13]);
  }
  assert.equal(jambs.length,3,'all left picture windows share the rigid datum');
  jambs.forEach(y=>near(y,datum+1.53));
  // Sample each actual sign stroke by line of sight from the authored camera.
  const camera=new T.PerspectiveCamera(60,1.6,.065,170);
  camera.position.set(px,p.y+1.68,pz);camera.rotation.set(vtar.pitch,vtar.yaw,0,'YXZ');
  camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
  const ray=new T.Raycaster(),sign=calls.filter(([id,x,y,z,w,h,d,hex])=>id==='put'&&['#29588b','#a23830'].includes(hex));
  assert.equal(sign.length,15);
  for(const [,x,h,z] of sign){
   const dest=new T.Vector3(cx+x,datum+h,cz+z+.048),uv=dest.clone().project(camera),d=dest.sub(camera.position);
   assert(Math.abs(uv.x)<.92&&Math.abs(uv.y)<.92,'Sign clipped by camera: '+[uv.x,uv.y]);
   ray.set(camera.position,d.clone().normalize());ray.near=.02;ray.far=d.length()-.055;
   const result=ray.intersectObjects(scene.children,false);
   assert.equal(result.length,0,'Sign obscured by '+result[0]?.object.name);
  }
  assert.equal(mover.place({},{x:cx,z:cz,id:'ground'}),false,'unverified interior exposed');
  assert(travel.back());near(p.x,start.x);near(p.z,start.z);near(p.y,start.y);
  // Walk from the documented Gate 7 route intersection, along the already
  // recorded forecourt branch. This does not change or open the real gate.
  assert.deepEqual(route[0],[g.x,g.z]);
  let q={},n=0,peak=0,maxFloor=0,minCover=Infinity;
  assert(mover.place(q,{x:route[0][0],z:route[0][1],id:'ground'}));
  for(const leg of [route,[...route].reverse()]){
   for(let i=1;i<leg.length;i++){
    const [x,z]=leg[i-1],[tx,tz]=leg[i],h=Math.ceil(Math.hypot(tx-x,tz-z)/.065);
    for(let k=1;k<=h;k++){
     const [u,v]=[x+(tx-x)*k/h,z+(tz-z)*k/h],base=q.y;
     mover.move(q,u-q.x,v-q.z);n++;
     near(q.x,u);near(q.z,v);assert.equal(q.supportId,'ground');
     peak=Math.max(peak,Math.abs(q.y-base));
     const hits=mesh.at(u,v).map(j=>j.y-q.y);
     assert(hits.some(y=>y<.122),[u,v,hits]);
     const localMax=Math.max(...hits.filter(y=>y<=.122));
     assert(localMax>-.135,[u,v,localMax]);maxFloor=Math.max(maxFloor,Math.abs(localMax));
     const cover=Math.min(...hits.filter(y=>y>.319));
     assert(cover>1.768,[u,v,cover]);minCover=Math.min(minCover,cover);
    }
   }
  }
  near(q.y,start.y);near(q.x,start.x);near(q.z,start.z);assert(peak<.144);
  t.diagnostic(JSON.stringify({lite,n,peak,maxFloor,minCover}));
 }
});
