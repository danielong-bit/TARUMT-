import { gateCenter, gateEntranceSpawn, gateEntranceYaw } from './gate-alignment.mjs';
import { FLIGHT_LANDING } from './arena-flight.mjs';
import { campusProfile } from './campus-height.mjs';
import { CITC_ORIGINAL, citcInset } from './citc-setback.mjs';

// Separate from the historical 27s Arena roof flight and the manual movement
// controller. Foot-level positions are game world metres, not geographic GPS.
// Each straight spatial segment has a reviewed collision corridor. Do not round
// spatial corners without replaying the new swept volume through the live scene.
export const CAMPUS_TOUR_START = Object.freeze({x:gateEntranceSpawn[0],z:gateEntranceSpawn[1],id:'ground'});
export const CAMPUS_TOUR_LANDING = FLIGHT_LANDING;
export const CAMPUS_TOUR_DURATION = 95;
export const CAMPUS_TOUR_EXTENDED_DURATION = 203;
export const campusTourChapters = Object.freeze([
 Object.freeze([0,'01 · TAR UMT Gate 1']),
 Object.freeze([5.8,'02 · Arena entrance']),
 Object.freeze([15.5,'03 · Arena & Skyfield']),
 Object.freeze([30.7,'04 · Dewan Tunku Abdul Rahman']),
 Object.freeze([41.7,'05 · Main Library']),
 Object.freeze([52.7,'06 · Yum Yum · Block L']),
 Object.freeze([59.7,'07 · Return to Gate 1']),
 Object.freeze([83.2,'08 · Main entrance landing'])
]);
export const campusTourLocationNames = Object.freeze(campusTourChapters.map(([,name])=>name.slice(5)));
const EYE = 1.68;
// Seventh-degree ease has zero velocity, acceleration and jerk at both segment
// endpoints. This permits exact joins/holds without switching positions or aim.
const smooth = u=>u<=0?0:u>=1?1:u*u*u*u*(35+u*(-84+u*(70-20*u)));
const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
const nearAngle = (a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
const mix=(a,b,u)=>a+(b-a)*u;
const point=(t,x,y,z,tx,ty,tz)=>({t,x,y,z,tx,ty,tz});
function cameraAt(k){
 if(Number.isFinite(k.yaw)&&Number.isFinite(k.pitch))return [k.yaw,k.pitch];
 const dx=k.x-k.tx,dz=k.z-k.tz;
 return [Math.atan2(dx,dz),Math.atan2(k.ty-k.y-EYE,Math.hypot(dx,dz))];
}

// Construct once after the mover has validated start and touchdown supports.
// Consumers may reuse `out` for every render frame; no hot-path allocation is
// needed. Route durations/positions are separated from live weather speed.
export function createCampusTour(startY=0,landingY=0,{includeCITC=false,origin=CAMPUS_TOUR_START,landing=CAMPUS_TOUR_LANDING}={}){
 if(!Number.isFinite(startY)||!Number.isFinite(landingY))throw new TypeError('Campus tour requires finite start and landing heights');
 const {x:sx,z:sz}=origin,{x:lx,z:lz}=landing;
 const [gx,gz]=gateCenter,arenaSignY=campusProfile(0,0)+(-.2173546147719435+2.4426453733071276)/2;
 const sign=[8.2154,arenaSignY,43.3823],arena=[0,19.5,0],dtar=[50.66,10.5,-24.82],library=[-53.38,10.5,-72.08],yum=[-53.38,3.5,-3.06],gate=[gx,3.1,gz];
 let duration=CAMPUS_TOUR_DURATION,chapters=campusTourChapters,locationNames=campusTourLocationNames;
 let keys=[
  {...point(0,sx,startY,sz,...gate),yaw:gateEntranceYaw,pitch:.058},
  {...point(1.3,sx,startY,sz,...gate),yaw:gateEntranceYaw,pitch:.058},
  point(8.8,10.93,2.5,54.45,...sign),
  point(11,10.93,2.5,54.45,...sign),
  point(15.5,10.93,14,54.45,5,14,20),
  point(22,23,32,35,...arena),
  point(28.7,25,36,0,...arena),
  point(35.3,32.28,36,-6.44,...dtar),
  point(50.7,-31.76,36,-57.64,...library),
  point(57.2,-38.84,36,-38.17,...yum),
  point(70.2,-24.11,36,27.88,...gate),
  point(75.2,-28,36,46,...gate),
  point(83.2,lx,31.5,lz,...gate),
  point(CAMPUS_TOUR_DURATION,lx,landingY,lz,...gate)
 ];
 if(includeCITC){
  const [cx,cz]=citcInset(...CITC_ORIGINAL);
  // The actual CITC "cyber" label is at local (-5.98,8.93,23.81),
  // under the arrival kit's +PI/2 world transform. It faces +Z.
  const citc=[cx+23.81,campusProfile(cx,cz)+8.93,cz+5.98];
  const gate2=[-92.6,campusProfile(-92.6,134.24)+2.25,134.24];
  const arrive=[[-38,36,20],[-42,36,26],[-58,36,42],[-74,36,60],[-74,36,96],[-94,36,128],[-94,36,136],[-105,36,146]];
  const leave=[[-94,36,144],[-86,36,134],[-56,36,104],[-22,36,74],[-22,36,56],[-24,36,52],[-24.11,36,27.88]];
  const formerReturn=keys.findIndex(k=>k.t===70.2),head=keys.slice(0,formerReturn),tail=keys.slice(formerReturn+1);
  const append=(xyz,aim,hold=0)=>{
   const a=head.at(-1),b=point(0,...xyz,...aim),[ya,pa]=cameraAt(a),[yb,pb]=cameraAt(b);
   const dist=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
   b.t=a.t+(hold||Math.max(2.8,2.1875*dist/10.5,2.1875*Math.abs(b.y-a.y)/5.5,
    2.1875*Math.abs(nearAngle(ya,yb)-ya)/.68,2.1875*Math.abs(clamp(pa,-.93,1.25)-clamp(pb,-.93,1.25))/.65));
   head.push(b);return b.t;
  };
  for(let i=0;i<arrive.length;i++){
   const next=arrive[i+1];append(arrive[i],next?[next[0],19,next[2]]:citc);
  }
  const citcChapter=head.at(-1).t;
  append([-105,6,146],citc);append([-105,6,146],citc,2.5);
  const gateChapter=head.at(-1).t;
  append([-94,2,144],gate2);append([-94,2,144],gate2,2.5);
  const returnChapter=head.at(-1).t;
  for(let i=0;i<leave.length;i++){
   const next=leave[i+1];append(leave[i],i===0?gate2:i===leave.length-1?gate:next?[next[0],19,next[2]]:gate);
  }
  const shift=head.at(-1).t-70.2;duration=CAMPUS_TOUR_EXTENDED_DURATION;
  keys=[...head,...tail.map((k,i)=>({...k,t:i===tail.length-1?duration:k.t+shift}))];
  chapters=Object.freeze([...campusTourChapters.slice(0,6),
   [57.2,'07 · West campus approach'],[citcChapter,'08 · CITC exterior'],[gateChapter,'09 · Gate 2 · Jalan Malinja'],
   [returnChapter,'10 · Return to Gate 1'],[83.2+shift,'11 · Main entrance landing']].map(k=>Object.freeze(k)));
  locationNames=Object.freeze(chapters.map(([,name])=>name.slice(5)));
 }
 for (let i=0;i<keys.length;i++){
  const k=keys[i],[yaw,pitch]=cameraAt(k);
  k.yaw=i?nearAngle(keys[i-1].yaw,yaw):yaw;k.pitch=clamp(pitch,-.93,1.25);
  Object.freeze(k);
 }
 Object.freeze(keys);
 function pose(seconds,reducedMotion=false,out={}){
  const t=clamp(Number.isFinite(seconds)?seconds:0,0,duration);
  let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;
  const a=keys[i],b=keys[i+1],raw=(t-a.t)/(b.t-a.t),u=smooth(raw);
  out.x=mix(a.x,b.x,u);out.y=mix(a.y,b.y,u);out.z=mix(a.z,b.z,u);
  out.yaw=mix(a.yaw,b.yaw,u);out.pitch=mix(a.pitch,b.pitch,u);
  // Keep subtle roll confined to movement between cameras. Zero at every join
  // and no banking on the stationary takeoff/logo or final vertical landing.
  const turn=b.yaw-a.yaw,translation=Math.hypot(b.x-a.x,b.z-a.z);
  out.roll=reducedMotion||translation<.1||raw<=0||raw>=1?0:Math.sign(turn)*.008*Math.min(1,Math.abs(turn))*Math.sin(Math.PI*raw)**4;
  let chapter=0;while(chapter<chapters.length-1&&t>=chapters[chapter+1][0])chapter++;
  out.chapter=chapter;
  return out;
 }
 return Object.freeze({duration,chapters,locationNames,keys,pose});
}
