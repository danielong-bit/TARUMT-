// Targeted floor and clearance tests. The separate offline Chromium script
// traverses the *entire* packed world from Gate 1, including props and trees.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {legs,gallerySteps,westSteps} from './yum-rimba-walk.mjs';
import {buildYumYum} from '../src/yum-yum.mjs';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {installRimba} from '../src/campus-packs/rimba.mjs';
import {fitRimbaEastCanopy} from '../src/rimba-east-link.mjs';
import {campusGroundHeight,campusProfile as grade,configureCampusCuts,worldV7} from '../src/campus-height.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';
import {YUM_RIMBA_VIEW as view} from '../src/yum-rimba-route.mjs';
import {installYumRimbaSide} from '../src/yum-rimba-side.mjs';
import {installYumRimbaCrossing} from '../src/yum-rimba-crossing.mjs';
import {installYumRimbaApproach} from '../src/yum-rimba-approach.mjs';

function model(){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group();
 const cuts=[],colliders=[],surfaces=[];
 const api={scene,present,after,lite:false,highRelief:true,
  terrainCut:q=>cuts.push({...q,delta:null,feather:q.feather??.1}),
  block:(x,z,w,d,yaw=0,range={})=>colliders.push({x,z,w,d,yaw,...range}),
  support:s=>surfaces.push({...s}),sign(){},box:()=>null};
 buildYumYum(T,api);
 installTeachingCourts(T,api);
 installRimba(T,api);
 fitRimbaEastCanopy(api,{});
 configureCampusCuts(cuts);
 for(const s of surfaces)s.y+=grade(...(s.gradeAnchor??[s.x,s.z]));
 for(const b of colliders)for(const attr of ['minY','maxY'])if(Number.isFinite(b[attr]))b[attr]+=grade(...(b.gradeAnchor??[b.x,b.z]));
 // New absolute-height geometry is attached after the legacy grading pass.
 installYumRimbaApproach(T,api,grade);installYumRimbaCrossing(T,api,grade);installYumRimbaSide(T,api,grade);
 const field=createSupportField({ground:campusGroundHeight,surfaces});
 return createVerticalMover({field,colliders,world:worldV7});
}

test('Gate-side Yum Yum shops → west descent → Block C court → Rimba + optional gallery and return',t=>{
 const mover=model(),init=legs.shops[0],start=mover.field.at(...init).at(-1).id;
 let count=0;
 for(const [stride,height] of [[.041,1.76],[.078,1.18],[.22,1.76]]){
  // Start once. No relocation between stages or before the return.
  const player={bodyHeight:height},trip=[];
  assert(mover.place(player,{x:init[0],z:init[1],id:start}));
  const startY=player.y;
  const order=Object.entries(legs).slice(1);
  for(const reverse of [false,true])for(const [key,line] of (reverse?[...order].reverse():order)){
   const points=reverse?[...line].reverse():line;
   const stepIds=[player.supportId],startY=player.y;let uphill=0,downhill=0;
   for(const [x,z] of points.slice(1)){
    const a=player.x,b=player.z,n=Math.ceil(Math.hypot(x-a,z-b)/stride);
    for(let i=1;i<=n;i++){
     const px=a+(x-a)*i/n,pz=b+(z-b)*i/n,y=player.y;
     mover.move(player,px-player.x,pz-player.z);
     assert(Math.hypot(player.x-px,player.z-pz)<1e-6,key+' blocked '+[px,pz,player.supportId]);
     assert(mover.open(player.x,player.y,player.z,height));
     const foot=mover.field.at(px,pz).find(f=>f.id===player.supportId);
     assert(foot&&Math.abs(foot.y-player.y)<1e-5,'Unsupported at '+[px,pz]);
     if(player.supportId!==stepIds.at(-1))stepIds.push(player.supportId);
     uphill+=Math.max(0,player.y-y);downhill+=Math.max(0,y-player.y);count++;
    }
   }
   const event={key,stepIds,uphill,downhill,startY,endY:player.y};
   if(reverse){
    const a=trip.find(q=>q.key===key);
    assert.deepEqual(stepIds,[...a.stepIds].reverse(),key+' did not reverse through the same supports');
    assert(Math.abs(player.y-a.startY)<1e-5,key+' did not return to start height');
   }else trip.push(event);
  }
  const segment=key=>trip.find(q=>q.key===key);
  assert(Math.hypot(player.x-init[0],player.z-init[1],player.y-startY)<1e-5);
  assert.deepEqual(segment('flight').stepIds.filter(id=>/^yum-west-\d\d$/.test(id)),westSteps);
  assert(segment('flight').stepIds.includes('yum-west-landing'));
  assert(segment('flight').uphill<.0001);
  assert(segment('shops').stepIds.includes('yum-front-slope'));
  assert.deepEqual(segment('court').stepIds,['ground']);
  assert(segment('yum').endY>segment('apron').endY);
  assert(segment('link').stepIds.includes('yum-rimba-ramp'));
  assert.deepEqual(segment('entry').stepIds,['yum-rimba-landing','yum-rimba-step-1','yum-rimba-step-2','ground']);
  assert(segment('entry').uphill<.0001);
  assert.deepEqual(segment('east').stepIds,['ground',...gallerySteps('east'),'rimba-gallery']);
  assert.deepEqual(segment('west').stepIds,['rimba-gallery',...gallerySteps('west').reverse(),'ground']);
 }
 t.diagnostic(count+' movement samples, including each outward and return leg');
 const player={};assert(mover.place(player,{x:init[0],z:init[1],id:start}));
 const travel=createGuideTravel({mover,player,readView:()=>({yaw:0,pitch:0,crouched:false}),nodes:guideArrivals({yumRimba:view})});
 assert(travel.ready('yum-rimba'));assert(travel.jump('yum-rimba'));assert.equal(player.supportId,view.supportId);
 assert(travel.back());assert.equal(player.supportId,start);
});

