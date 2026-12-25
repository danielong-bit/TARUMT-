import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {map} from '../src/world.mjs';
import {campusGroundHeight,campusProfile,configureCampusCuts,groundGradeRefinements,worldV7} from '../src/campus-height.mjs';
import {entryCuts} from '../src/block-l/front-pocket.mjs';
import {riseWest,riseYard} from '../src/block-l/placement.mjs';
import {poolCuts} from '../src/campus-packs/pool-layout.mjs';
import {WEST_CUT} from '../src/west-grade.mjs';
import {dtarSupports} from '../src/teaching-courts/dtar-porch.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {gateFooting,gateKerbBase} from '../src/pintu-paving.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';

const cuts=[...entryCuts,...[riseWest,riseYard].map(r=>({...r,id:r.id+'-cut'})),...poolCuts(map),WEST_CUT].map(q=>({...q,feather:q.feather??.1,delta:null}));
configureCampusCuts(cuts);
const stairs=dtarSupports([51.34,-24.82]).map(s=>({...s,y:s.y+campusProfile(...s.gradeAnchor)}));
const toe=stairs.find(s=>s.id==='dtar-exit-south-step-5');
test('DTAR existing south stair is walkably connected to its terrain, not a new ramp',()=>{
 assert.ok(Math.abs(toe.x-59.97)<1e-8);
 assert.ok(Math.abs(toe.z+toe.d/2+9.82)<1e-8);
 const g=campusProfile(toe.x,-9.8);
 assert.ok(Math.abs(g-4.780378)<.003);
 assert.ok(Math.abs(g-toe.y)<.17);
 // The new local blend must stay clear of the adjacent road shoulder.
 const preservedRoadGrade=[4.601232098619322,4.601394788170541,4.609914483260423,4.35180586734616,4.34649561338467,4.307493205239925,4.285311168095398,4.278435882760179,4.225673810669417];
 let i=0;for(const x of [58.42,59.97,61.52])for(const z of [-8.90,-8.86,-8.5]){
  assert.ok(Math.abs(campusProfile(x,z)-preservedRoadGrade[i++])<1e-8,'existing road grade changed');
 }
});
for(const lite of [false,true])test(`DTAR existing south stair toe: real graded road bed and local ground triangle contact (${lite?'Lite':'Full'})`,()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[];
 installCampusRoads(T,{scene,present,after,lite,highRelief:true,block:(x,z,w,d,yaw=0,o={})=>colliders.push({x,z,w,d,yaw,...o})},{recurveMalinja:true,arcade:true});
 const pavement=roadPlayerBed({kerbBase:gateKerbBase(campusProfile)}),groundStats={};
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false,roadPlayerBed:pavement,cutRects:cuts,refineRects:groundGradeRefinements});
 const mesh=makeCampusGround(T,campusProfile,{step:lite?5:3.5,cutRects:cuts,refineRects:groundGradeRefinements,groundStats});
 const field=createSupportField({ground:gateFooting(campusGroundHeight),pavement,surfaces:stairs});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 let maxStep=0;
 for(const x of [59.52,59.97,60.42]){
  const p={}; assert(mover.place(p,{x,z:-12.2,id:'dtar-hall-floor'}));
  for(const [a,b] of [[-12.2,-8.95],[-8.95,-12.2]]){
   const n=Math.ceil(Math.abs(b-a)/.04),dz=(b-a)/n;
   for(let i=1;i<=n;i++){
    const y=p.y; mover.move(p,0,dz);
    assert.ok(Math.abs(p.z-(a+dz*i))<.003,`blocked at x=${x} z=${p.z} expected ${a+dz*i}`);
    maxStep=Math.max(maxStep,Math.abs(p.y-y));
   }
   assert.equal(p.supportId,b>-10?'ground':'dtar-hall-floor');
  }
 }
 assert.ok(maxStep<.235001);
 const geometry=mesh.geometry,pos=geometry.attributes.position,idx=geometry.index,local=[];
 for(let i=0;i<idx.count;i+=3){
  const vs=[0,1,2].map(n=>{const j=idx.getX(i+n);return [pos.getX(j),pos.getY(j),pos.getZ(j)]});
  const [a,b,c]=vs,loX=Math.min(...vs.map(v=>v[0])),hiX=Math.max(...vs.map(v=>v[0])),loZ=Math.min(...vs.map(v=>v[2])),hiZ=Math.max(...vs.map(v=>v[2]));
  if(hiX<58.42||loX>61.52||hiZ<-10.2||loZ>-8.9)continue;
  const u=b[0]-a[0],v=b[2]-a[2],w=c[0]-a[0],t=c[2]-a[2],det=u*t-v*w;
  if(Math.abs(det)<1e-9)continue;
  local.push({a,u,v,w,t,det,dy:b[1]-a[1],dv:c[1]-a[1]});
 }
 let worst=0,n=0,penetrating=0;
 for(let i=0;i<=38;i++)for(let j=0;j<=13;j++){
  const x=58.42+3.1*i/38,z=-10.2+1.3*j/13; let top=-Infinity;
  for(const q of local){const X=x-q.a[0],Z=z-q.a[2],u=(X*q.t-Z*q.w)/q.det,w=(q.u*Z-q.v*X)/q.det;if(u< -1e-7||w< -1e-7||u+w>1+1e-7)continue;top=Math.max(top,q.a[1]+q.dy*u+q.dv*w);}
  assert.ok(Number.isFinite(top),`missing physical terrain triangle at ${x},${z}`);
  const error=top-(campusProfile(x,z)-.032);worst=Math.max(worst,Math.abs(error));n++;if(top>campusProfile(x,z)+.03)penetrating++;
 }
 assert.ok(worst<.03,`terrain triangle datum error ${worst}`);assert.equal(penetrating,0);
 assert.ok(groundStats.dtarSouthLanding.added>0&&groundStats.dtarSouthLanding.added<=1024);
 assert.equal(groundStats.dtarSouthLanding.capped,false);
 console.log({tier:lite?'Lite':'Full',laneMoves:6,maxStep,samples:n,worst,penetrating,ground:groundStats.dtarSouthLanding});
});
