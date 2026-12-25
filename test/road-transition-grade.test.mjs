import test from 'node:test';
import assert from 'node:assert/strict';
import {ROAD_TRANSITIONS,createRoadTransitions} from '../src/road-transition-grade.mjs';
import {baselineCampusProfile,campusProfile} from '../src/campus-height.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {roadTransitionContact} from '../scripts/qa/road-transition-contact.mjs';

const point=(q,u,v)=>[q.x+q.dx*u+q.dz*v,q.z+q.dz*u-q.dx*v],delta=(x,z)=>campusProfile(x,z)-baselineCampusProfile(x,z);
test('five bounded road blends retain both existing endpoint cross-sections and outer verge',()=>{
 assert.equal(ROAD_TRANSITIONS.length,5);
 for(const q of ROAD_TRANSITIONS){
  for(const u of [q.from,q.to])for(let i=-8;i<=8;i++){
   const v=i/8*(q.half+q.feather),p=point(q,u,v);
   assert(Math.abs(delta(...p))<1e-7,JSON.stringify([q.id,u,v,p,delta(...p)]));
   const near=point(q,u+(u===q.from?1:-1)*.001,v);
   assert(Math.abs(delta(...near))<1e-4,'new sharp endpoint near '+q.id);
  }
  for(const v of [-q.half-q.feather,q.half+q.feather])for(let i=0;i<=20;i++){
   const p=point(q,q.from+(q.to-q.from)*i/20,v);
   assert(Math.abs(delta(...p))<1e-7,'changed outside verge '+q.id);
  }
 }
 const baseline=(x,z)=>Math.sin(x*.14)+Math.cos(z*.09)*.2,patch=createRoadTransitions(baseline);
 assert.equal(patch(NaN,0,2),2);assert.equal(patch(0,Infinity,2),2);
 for(const q of ROAD_TRANSITIONS){
  const [x,z]=point(q,(q.from+q.to)/2,.37),base=baseline(x,z);
  assert(Math.abs(patch(x,z,base+1.25)-patch(x,z,base)-1.25)<1e-10,'do not replace existing ground-cut offset');
 }
});
test('buildings and unrelated roads retain their authored elevation; corrected road profiles no longer have flagged centreline knees',t=>{
 const wings=campusPlan().wings;let footprintSamples=0;
 for(const w of wings){
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw),n=Math.ceil(w.w/.5),k=Math.ceil(w.d/.5);
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   const u=(i/n-.5)*w.w,v=(j/k-.5)*w.d;
   assert.equal(delta(w.x+c*u+s*v,w.z-s*u+c*v),0,'building ground moved: '+w.name);footprintSamples++;
  }
 }
 assert(wings.length>=90);
 const changed=new Set(['east-campus','a-dropoff','sb-front','arena-east']),net=createRoadIndex({recurve:true});
 let maxEastWalk=0,stations=0,flags=0;
 for(const l of net.lines){
  const n=Math.ceil(l.length/.5),ds=l.length/n;
  for(let i=0;i<=n;i++){
   const p=l.at(i*ds),diff=Math.abs(delta(...p));
   if(!changed.has(l.id)){
    if(l.id==='east-cafe')maxEastWalk=Math.max(maxEastWalk,diff);
    else assert(diff<1e-7,'changed unrelated '+l.id);
   }
   if(l.kind!=='road'||i===0||i===n||l.pedestrian?.(p))continue;
   const y=campusProfile(...p),a=campusProfile(...l.at((i-1)*ds)),b=campusProfile(...l.at((i+1)*ds));
   if(Math.abs(a-2*y+b)>.055)flags++;stations++;
  }
 }
 assert.equal(flags,0);assert.equal(stations,6181);assert(maxEastWalk<.04,'altered neighbouring walk beyond small shoulder taper');
 t.diagnostic(footprintSamples+' unchanged footprint probes across '+wings.length+' wings, '+stations+' motor road stations, adjacent walk maximum '+maxEastWalk.toFixed(4));
});
test('road verge blends never cross the existing continuous-walk grade limit',t=>{
 let peak=0;
 for(const q of ROAD_TRANSITIONS)for(let u=q.from-.2;u<q.to+.21;u+=.25)for(let v=-q.half-q.feather-.2;v<q.half+q.feather+.21;v+=.25){
  const [x,z]=point(q,u,v),d=.02,g=Math.hypot(campusProfile(x+d,z)-campusProfile(x-d,z),campusProfile(x,z+d)-campusProfile(x,z-d))/(2*d);
  assert(g<.8,'new off-axis lockout in '+q.id+' '+[x,z,g]);peak=Math.max(peak,g);
 }
 t.diagnostic('sampled patch/shoulder peak '+peak.toFixed(4));
});
for(const lite of [true,false])test('real emitted road triangles, base terrain, vehicle skin and reversible player path agree, lite='+lite,t=>{
 const rows=roadTransitionContact(lite);
 assert.equal(rows.length,5);let probes=0;
 for(const r of rows){
  assert(r.capChecks>=85,JSON.stringify(r));probes+=r.capChecks;
  assert.equal(r.missing,0,JSON.stringify(r));assert.equal(r.terrainMissing,0,JSON.stringify(r));assert.equal(r.terrainPokes,0,JSON.stringify(r));
  assert(r.minTerrainGap>.025&&r.maxTerrainGap<.16,JSON.stringify(r));
  assert(r.maxContact<.000002&&r.maxVehicleSurface<.03,JSON.stringify(r));
  assert(r.peakGrade<30&&r.secondDiff<.055,JSON.stringify(r));
  assert.equal(r.blocked,0,JSON.stringify(r));assert(r.maxWalkStep<.041,JSON.stringify(r));
 }
 t.diagnostic(probes+' true ray/support probes; all five roads clear on each side and both directions');
});
