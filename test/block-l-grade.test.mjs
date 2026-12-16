// Desktop, CPU only. Test the actual floor triangles as well as the mover:
// an isolated landing support must not hide grass sticking through a stair.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusProfile as h,campusGroundHeight as ground,configureCampusCuts,worldV7,groundGradeRefinements as refineRects,campusSiteHeight} from '../src/campus-height.mjs';
import {buildYumYum,YUM_YUM_ROUTES} from '../src/yum-yum.mjs';
import {riseWest,riseYard,tile,branch} from '../src/block-l/placement.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {makeCampusGround} from '../src/grade-scene.mjs';
import {WEST_CUT} from '../src/west-grade.mjs';

test('Block L · shoulders fit without moving the upper court or the two lower landings',t=>{
 for(const [id,pad] of [['yum-yum',branch.front],['yum-rear',branch.rear],['yum-c-landing',branch.cPad],['yum-yard-landing',branch.yardPad]]){
  const [x,z,w,d]=pad;
  for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
   const a=x+w*(i/20-.5),b=z+d*(j/20-.5);
   // East road, outside this fixture, has its own crossing tests.
   if(a<=-46)assert(Math.abs(h(a,b)-campusSiteHeight(id))<1e-6,id+' tilted '+[a,b]);
  }
 }
 const slopes={};
 for(const [name,x0,x1,z0,z1,limit] of [
  ['service approach',-69,-57,-12,0,.70],['west flight',-65,-57,0,18,.59],
  ['lawn flight',-66,-46,20,26.4,.55],['bus walk',-66,-46,26.4,37,.47]
 ]){
  const e=.01;let max=0;
  for(let i=Math.round(x0*20);i<=x1*20;i++)for(let j=Math.round(z0*20);j<=z1*20;j++){
   const x=i/20,z=j/20,g=Math.hypot(h(x+e,z)-h(x-e,z),h(x,z+e)-h(x,z-e))/(2*e);
   assert(g<limit,name+' steep patch at '+[x,z,g]);max=Math.max(g,max);
  }
  slopes[name]=+max.toFixed(4);
 }
 t.diagnostic('Peak local gradients: '+JSON.stringify(slopes));
});

test('Block L · both open flanks walk both ways, west walk merges gradually, turf sits below both flight rims',t=>{
 const surfaces=[],colliders=[],cuts=[{...WEST_CUT,delta:null,feather:.1}];
 buildYumYum(T,{scene:new T.Group(),after:new T.Group(),present:new T.Group(),lite:false,highRelief:true,
  block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw}),
  support:s=>surfaces.push({...s,y:s.y+h(...s.gradeAnchor)}),
  terrainCut:s=>cuts.push({...s,delta:null,feather:.1})});
 configureCampusCuts(cuts);
 const field=createSupportField({surfaces,ground}),mover=createVerticalMover({field,colliders,world:worldV7});
 const turf=makeCampusGround(T,h,{step:3.5,refineRects,cutRects:cuts});
 const g=turf.geometry,P=g.getAttribute('position'),I=g.index.array,local=[];
 for(let i=0;i<I.length;i+=3){
  const a=I[i],b=I[i+1],c=I[i+2];
  if(Math.max(P.getX(a),P.getX(b),P.getX(c))< -66||Math.min(P.getX(a),P.getX(b),P.getX(c))> -53||
     Math.max(P.getZ(a),P.getZ(b),P.getZ(c))<5||Math.min(P.getZ(a),P.getZ(b),P.getZ(c))>39)continue;
  local.push(a,b,c);
 }
 const section=new T.BufferGeometry();
 section.setAttribute('position',P);section.setIndex(local);
 const probe=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 const patch=new T.Mesh(section,new T.MeshBasicMaterial({side:T.DoubleSide}));
 function top(x,z){
  probe.ray.origin.set(x,3,z);
  return probe.intersectObject(patch,false)[0]?.point.y;
 }
 let gap=Infinity,checks=0;
 for(const cut of [riseWest,riseYard]){
  const west=cut===riseWest;
  for(const side of [-1,1])for(let j=0;j<181;j++){
   const u=(j+.5)/181-.5,x=cut.x+(west?cut.w*u:0),z=cut.z+(west?0:cut.d*u);
   assert.equal(ground(x,z),null,'uncut floor');
   assert.equal(top(x,z),undefined,'turf covers a stair');
   const tread=field.at(x,z).at(-1);
   assert(tread?.id.startsWith(cut.id+'-'),'missing tread '+[x,z]);
   const edge=top(x+(west?0:side*(cut.w/2+.011)),z+(west?side*(cut.d/2+.011):0));
   assert(tread.y-edge>.035,'buried stair rim '+[tread.id,x,z,tread.y,edge]);
   gap=Math.min(gap,tread.y-edge);checks++;
  }
 }
 let walked=0,maxGap=0,maxBus=0;
 const bus=YUM_YUM_ROUTES['west-frontage'].slice(-6);
 for(const line of [
  [[-64.5,6.39],[-57.4,6.39]],[[-64.5,9.82],[-57.4,9.82]],
  [[-57.30,20.33],[-57.30,24.44]],[[-54.20,20.5],[-54.20,24.40]],bus
 ])for(const path of [line,line.slice().reverse()]){
  const p={},[x,z]=path[0];assert(mover.place(p,{x,z,id:field.at(x,z).at(-1).id}));
  for(let i=1;i<path.length;i++){
   const [u,v]=path[i-1],[a,b]=path[i],length=Math.hypot(a-u,b-v),n=Math.ceil(length/.043);
   for(let j=1;j<=n;j++){
    const x=u+(a-u)*j/n,z=v+(b-v)*j/n,old=p.y,previous=p.supportId;
    mover.move(p,x-p.x,z-p.z);walked++;
    assert(Math.hypot(x-p.x,z-p.z)<1e-6,'invisible barrier at '+[x,z]);
    if(p.supportId==='ground'){
     const residual=Math.abs(p.y-top(x,z));
     assert(residual<.072,'terrain does not meet feet at '+[x,z,residual]);
     maxGap=Math.max(maxGap,residual);
     if(line===bus&&previous==='ground')maxBus=Math.max(maxBus,Math.abs(p.y-old)*n/length);
    }else assert(Math.abs(p.y-(campusSiteHeight('yum-yard-landing')+tile))<1e-6);
   }
  }
 }
 assert(maxBus<.22,'steep bus approach '+maxBus);
 t.diagnostic(JSON.stringify({rimSamples:checks,minimumRimGap:gap,walked,worstTurfGap:maxGap,maxBus}));
});

