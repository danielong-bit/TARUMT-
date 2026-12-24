import { gateCenter, gateEntranceSpawn, gateEntranceYaw } from './gate-alignment.mjs';
import { FLIGHT_LANDING } from './arena-flight.mjs';
import { campusProfile } from './campus-height.mjs';

// Separate from the historical 27s Arena roof flight and the manual movement
// controller. Foot-level positions are game world metres, not geographic GPS.
// Each straight spatial segment has a reviewed collision corridor. Do not round
// spatial corners without replaying the new swept volume through the live scene.
export const CAMPUS_TOUR_START = Object.freeze({x:gateEntranceSpawn[0],z:gateEntranceSpawn[1],id:'ground'});
export const CAMPUS_TOUR_LANDING = FLIGHT_LANDING;
export const CAMPUS_TOUR_DURATION = 95;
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
export function createCampusTour(startY=0,landingY=0){
 if(!Number.isFinite(startY)||!Number.isFinite(landingY))throw new TypeError('Campus tour requires finite start and landing heights');
 const {x:sx,z:sz}=CAMPUS_TOUR_START,{x:lx,z:lz}=CAMPUS_TOUR_LANDING;
 const [gx,gz]=gateCenter,arenaSignY=campusProfile(0,0)+(-.2173546147719435+2.4426453733071276)/2;
 const sign=[8.2154,arenaSignY,43.3823],arena=[0,19.5,0],dtar=[50.66,10.5,-24.82],library=[-53.38,10.5,-72.08],yum=[-53.38,3.5,-3.06],gate=[gx,3.1,gz];
 const keys=[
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
 for (let i=0;i<keys.length;i++){
  const k=keys[i],[yaw,pitch]=cameraAt(k);
  k.yaw=i?nearAngle(keys[i-1].yaw,yaw):yaw;k.pitch=clamp(pitch,-.93,1.25);
  Object.freeze(k);
 }
 Object.freeze(keys);
 function pose(seconds,reducedMotion=false,out={}){
  const t=clamp(Number.isFinite(seconds)?seconds:0,0,CAMPUS_TOUR_DURATION);
  let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;
  const a=keys[i],b=keys[i+1],raw=(t-a.t)/(b.t-a.t),u=smooth(raw);
  out.x=mix(a.x,b.x,u);out.y=mix(a.y,b.y,u);out.z=mix(a.z,b.z,u);
  out.yaw=mix(a.yaw,b.yaw,u);out.pitch=mix(a.pitch,b.pitch,u);
  // Keep subtle roll confined to movement between cameras. Zero at every join
  // and no banking on the stationary takeoff/logo or final vertical landing.
  const turn=b.yaw-a.yaw,translation=Math.hypot(b.x-a.x,b.z-a.z);
  out.roll=reducedMotion||translation<.1||raw<=0||raw>=1?0:Math.sign(turn)*.008*Math.min(1,Math.abs(turn))*Math.sin(Math.PI*raw)**4;
  let chapter=0;while(chapter<campusTourChapters.length-1&&t>=campusTourChapters[chapter+1][0])chapter++;
  out.chapter=chapter;
  return out;
 }
 return Object.freeze({duration:CAMPUS_TOUR_DURATION,chapters:campusTourChapters,locationNames:campusTourLocationNames,keys,pose});
}
