import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusGroundHeight,campusProfile,worldV7,groundGradeRefinements} from '../src/campus-height.mjs';
import {dtarSouthToe as toe,fitDtarSouthToe} from '../src/dtar-south-toe-grade.mjs';
import {installDtarSouthToe} from '../src/dtar-south-toe.mjs';
import {dtarSupports,DTAR_LIFT} from '../src/teaching-courts/dtar-porch.mjs';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {gateKerbBase,gateFooting} from '../src/pintu-paving.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {eastMeshProbe} from './east-mesh-probe.mjs';

test('DTAR toe correction is a bounded local verge fit, outside all motor road footprints and the established building floor',t=>{
 const index=createRoadIndex({recurve:true});let peak=0,paverPeak=0,centerPeak=0,n=0;
 for(let x=toe.west-toe.shoulder;x<=toe.east+toe.shoulder;x+=.025)for(let z=toe.back;z<=toe.end;z+=.025){
  assert.equal(index.near([x,z],.3,null,'road'),false,'fitted verge overlaps existing carriageway/kerb');
  const grade=Math.hypot((campusProfile(x+.005,z)-campusProfile(x-.005,z))/.01,(campusProfile(x,z+.005)-campusProfile(x,z-.005))/.01);
  peak=Math.max(grade,peak);if(x>=toe.west&&x<=toe.east&&z>=toe.foot)paverPeak=Math.max(grade,paverPeak);n++;
 }
 for(let z=toe.foot+.005;z<toe.end-.005;z+=.01)centerPeak=Math.max(centerPeak,Math.abs(campusProfile(toe.x,z+.005)-campusProfile(toe.x,z-.005))/.01);
 assert.ok(peak<.8&&paverPeak<.4&&centerPeak<.33);
 // Outside the verge and under the hall interior the correction is an
 // identity for arbitrary original grade values. It never cuts a higher bank.
 for(const y of [-12,0,4.85,12])for(const [x,z] of [[toe.x,toe.end],[toe.x,toe.back],[toe.west-toe.shoulder,toe.foot],[toe.east+toe.shoulder,toe.foot],[51.34,-24.82],[59.97,-39.8]])assert.equal(fitDtarSouthToe(x,z,y,4.73),y);
 assert.equal(fitDtarSouthToe(toe.x,toe.foot,8,4.73,()=>8),8);
 const lowest=dtarSupports([51.34,-24.82]).find(s=>s.id==='dtar-exit-south-step-5');
 assert.ok(Math.abs(lowest.d-.31)<1e-8);assert.ok(Math.abs(lowest.w-(toe.east-toe.west))<1e-8);
 t.diagnostic(`${n} local samples, peak shoulder grade ${peak.toFixed(4)}, center ${centerPeak.toFixed(4)}, any paver ${paverPeak.toFixed(4)}, no motor road overlap`);
});
function fixture(lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),surfaces=[],colliders=[],pavement=roadPlayerBed({kerbBase:gateKerbBase(campusProfile)});
 const a={scene,present,after,lite,highRelief:true,dk6:true,d108:true,scTutorial:true,seStudios:true,pavement,
  block(x,z,w,d,yaw=0,range={}){colliders.push({x,z,w,d,yaw,...range});},support(s){surfaces.push(s);}};
 installTeachingCourts(T,a);
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false,pads:[{x:51.34,z:-24.82,extraY:DTAR_LIFT,names:['DTAR · Block T / ']}]});
 for(const s of surfaces)s.y+=campusProfile(...(s.gradeAnchor??[s.x,s.z]));
 for(const b of colliders){const y=campusProfile(...(b.gradeAnchor??[b.x,b.z]));if(b.minY!==undefined)b.minY+=y;if(b.maxY!==undefined)b.maxY+=y;}
 const mesh=installDtarSouthToe(T,a,campusProfile);
 const terrain=makeCampusGround(T,campusProfile,{step:lite?5:3.5,refineRects:groundGradeRefinements});
 scene.add(terrain);
 const probe=eastMeshProbe(scene,{west:57,east:63,south:-7.5,north:-12.3,ceiling:6.7});
 const mover=createVerticalMover({field:createSupportField({ground:gateFooting(campusGroundHeight),surfaces,pavement}),colliders,world:worldV7});
 assert.ok(mesh.children.length&&pavement.count>0);
 return {mover,probe};
}
for(const lite of [true,false])test(`DTAR south stair real paver and mesh join, both directions, ${lite?'Lite':'Full'}`,t=>{
 const {mover,probe}=fixture(lite);let motion=0,rays=0,pavingContacts=0,maxVertical=0,maxCap=0,maxTerrain=0,seams=0;
 const supportSpecs=dtarSupports([51.34,-24.82]);
 // Travel from just beyond the fitted apron, over the cap and all five
 // original steps, through the threshold into the hall, and back.
 for(const offset of [-.6,-.3,0,.3,.6])for(const height of [1.76,1.18]){
  const p={bodyHeight:height},x=toe.x+offset,start=toe.end+.25;
  assert(mover.place(p,{x,z:start,id:'ground'}));
  const seen=new Set();
  for(const sign of [-1,1])for(let i=0;i<Math.ceil(5.95/.05);i++){
   const before=p.y,z=p.z;
   mover.move(p,0,sign*.05);
   motion++;assert.ok(Math.abs(p.z-z-sign*.05)<1e-6,JSON.stringify({p,x,i,sign}));
   maxVertical=Math.max(maxVertical,Math.abs(p.y-before));assert.ok(Math.abs(p.y-before)<.22);
   seen.add(p.supportId);
   if(p.z>=toe.foot+1e-5&&p.z<=toe.end-1e-5){
    const surfaces=probe.at(p.x,p.z),paint=surfaces.find(h=>h.name.startsWith('Campus streets')&&Math.abs(h.y-p.y)<.01);
    const soil=surfaces.find(h=>h.name==='V7 · terrain mesh');
    assert.ok(p.groundSkin===2&&paint&&soil,JSON.stringify({p,surfaces:surfaces.slice(0,12)}));
    const err=Math.abs(paint.y-p.y);maxCap=Math.max(maxCap,err);assert.ok(err<.003);
    const above=soil.y-paint.y;maxTerrain=Math.max(maxTerrain,above);assert.ok(above<-.003,'terrain pokes through toe');
    pavingContacts++;
   }else if(p.supportId.startsWith('dtar-exit-south-')&&p.z>-12.3){
    const hits=probe.at(p.x,p.z);const top=hits.find(h=>Math.abs(h.y-p.y)<.015);
    if(top)rays++;
    else{
     // At an exact shared tread boundary the support field intentionally
     // tolerates EPS; Float32 mesh triangles can expose its neighbour only.
     // Permit only that ≤20μm edge, never a face-interior contact error.
     const s=supportSpecs.find(v=>v.id===p.supportId),atEdge=s&&Math.abs(Math.abs(p.z-s.z)-s.d/2)<2e-5;
     assert.ok(atEdge&&hits.some(h=>h.name.startsWith('DTAR · Block T /')&&Math.abs(h.y-p.y)<.13),'not on actual rendered tread '+JSON.stringify({p,hits:hits.slice(0,8)}));seams++;
    }
   }
   if(i===Math.ceil(5.95/.05)-1&&sign===-1)assert.equal(p.supportId,'dtar-hall-floor');
  }
  assert.equal([...seen].filter(id=>id.includes('-step-')).length,5);
  assert.equal(p.supportId,'ground');assert.ok(Math.abs(p.z-start)<1e-6);
 }
 // The wider outer landing is walkable; the existing narrower exit leaves
 // still block the body at ±1.05. Do not remove actual door collisions.
 for(const offset of [-1.05,1.05]){
  const p={},x=toe.x+offset;
  assert(mover.place(p,{x,z:toe.end-.12,id:'ground'}));
  for(let z=0;z<90;z++)mover.move(p,0,-.06);
  assert.notEqual(p.supportId,'dtar-hall-floor');assert.ok(p.z<toe.foot-.5);
 }
 assert.ok(pavingContacts>500&&rays>800);
 t.diagnostic(`${motion} movement samples, ${pavingContacts} exact paver contacts (${maxCap.toFixed(5)} max error), ${rays} rendered stair contacts + ${seams} exact shared edges, max vertical ${maxVertical.toFixed(5)}`);
});
