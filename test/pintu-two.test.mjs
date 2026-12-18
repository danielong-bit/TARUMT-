import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installMalinjaStart,MALINJA_ROUTE} from '../src/malinja-start.mjs';
import {installCitcStreetview,CITC_STREET_START} from '../src/citc-streetview.mjs';
import {streetBoundsIntersect} from '../src/citc-road-frontage.mjs';
import {campusGroundHeight,campusProfile as grade,worldV7} from '../src/campus-height.mjs';
import {gateFooting,paverY} from '../src/pintu-paving.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {MALINJA_YUM} from '../src/malinja-route.mjs';

function fixture(lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[],notes=[];
 const api={scene,present,after,streetObstacles:colliders,lite,
  block(x,z,w,d,yaw=0){colliders.push({x,z,w,d,yaw});},
  sign(text,x,y,z,w,h,options){notes.push({text,x,y,z,w,h,options});}};
 installMalinjaStart(T,api,grade,{replaceGateApron:true});
 const {root}=installCitcStreetview(T,api,grade);
 scene.updateMatrixWorld(true);after.updateMatrixWorld(true);
 const field=createSupportField({ground:gateFooting(campusGroundHeight)});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 return {root,after,notes,colliders,mover};
}
const down=new T.Vector3(0,-1,0);
function hits(root,x,z){
 return new T.Raycaster(new T.Vector3(x,grade(x,z)+4,z),down,0,5).intersectObject(root,true);
}
for(const lite of [true,false]){
 test('Gate 2 cone soles follow the grade and never enter a post, tree or booth, lite='+lite,()=>{
  const {root,colliders,mover,after}=fixture(lite);
  const cones=root.getObjectByName('Pintu 2 / cones'),m=new T.Matrix4();
  assert.equal(cones.count,6);
  const apron=root.getObjectByName('Gate 2 / grade-following interlocking apron');
  for(let i=0;i<cones.count;i++){
   cones.getMatrixAt(i,m);
   const {x,y,z}=new T.Vector3().setFromMatrixPosition(m);
   const blockers=colliders.filter(c=>streetBoundsIntersect({x,z,w:.34,d:.34},c,.035));
   assert.equal(blockers.length,1,JSON.stringify(blockers));
   assert.equal(blockers[0].w,.34);
   assert.ok(!mover.open(x,y,z));
   const top=hits(root,x,z).find(h=>Math.abs(h.point.y-y)<.0001);
   assert.ok(top,'rubber base must touch cone');
   const base=i<3?hits(apron,x,z)[0].point.y:grade(x,z)+.066;
   assert.ok(Math.abs(base+.043-y)<.003);
   assert.ok(hits(after,x,z).length===0);
  }
 });
 test('Gate 2 paved walking surface, paint and return paths agree, lite='+lite,()=>{
  const {root,mover,after}=fixture(lite);
  const apron=root.getObjectByName('Gate 2 / grade-following interlocking apron');
  for(let k=0;k<4;k++){
   const x=-92.6+(-3.64+.17*k-.56+.15*k)/2,z=134.24+(2.73+2.34)/2-k*.8;
   const p=hits(apron,x,z)[0].point.y,mark=hits(root,x,z)[0].point.y;
   assert.ok(mark-p>.015&&mark-p<.032,mark-p);
   assert.ok(Math.abs(mover.field.at(x,z)[0].y-p)<.01);
  }
  for(const route of [MALINJA_ROUTE,MALINJA_YUM.slice(0,4)]){
   const p={bodyHeight:1.76};
   assert.ok(mover.place(p,{x:route[0][0],z:route[0][1]}));
   for(const path of [route,route.toReversed()])for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(x-a,z-b)/.031);
    for(let j=1;j<=n;j++){
     const y=p.y;
     mover.move(p,(x-a)/n,(z-b)/n);
     assert.ok(Math.hypot(p.x-a-(x-a)*j/n,p.z-b-(z-b)*j/n)<.001,'snag at '+[p.x,p.z]);
     assert.ok(Math.abs(p.y-y)<.024);
    }
   }
  }
  for(let i=0;i<27;i++){
   const x=CITC_STREET_START.x,z=130.4+i*.31,y=grade(x,z)+paverY;
   assert.ok(Math.abs(hits(apron,x,z)[0].point.y-y)<.01);
   for(const layer of [root,after])assert.ok(!hits(layer,x,z).some(hit=>hit.point.y>y+.06&&hit.point.y<y+2.4));
  }
 });
}
test('Pintu 2 notice board, hinged gate, deep footings and era-specific wear',()=>{
 const {root,notes,after,mover}=fixture(false);
 const piers=root.getObjectByName('Pintu 2 / piers'),tips=root.getObjectByName('Pintu 2 / spearheads');
 assert.ok(piers.count>10&&tips.count>100);
 for(let i=0;i<piers.count;i++){
  const m=new T.Matrix4();piers.getMatrixAt(i,m);
  const [x,y,z]=new T.Vector3().setFromMatrixPosition(m).toArray();
  assert.ok(y-m.elements[5]/2<grade(x,z)-1);
  assert.equal(mover.open(x,y,z),false);
 }
 for(const label of ['PINTU 2','PERHATIAN','NO','TAR UMT']){
  const sign=notes.find(s=>s.text===label&&Math.abs(s.x+92.6)<10);
  assert.ok(sign,label);
  const {x,y,z,options}=sign,yaw=options.yaw??0;
  const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),0,.1);
  const gap=ray.intersectObject(root,true)[0]?.distance;
  assert.ok(gap>=.019&&gap<=.031,label+' '+gap);
 }
 assert.ok(after.children.some(o=>o.name.endsWith(':3')));
});
