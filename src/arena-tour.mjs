// Continuous in-engine camera; no video, cut or separate map.
import {gateCenter} from './gate-alignment.mjs';
import {FLIGHT_ROOF,FLIGHT_LANDING} from './arena-flight.mjs';

export const TOUR_DURATION=27;
const clamp01=n=>Math.max(0,Math.min(1,n));
function ease(t,a,b){
 const u=clamp01((t-a)/(b-a));
 return u*u*u*(10+u*(-15+u*6));
}
export const tourChapters=Object.freeze([
 [0,'01 · Arena L6 球场'],[6,'02 · 越过 Arena 屋顶'],[13.2,'03 · 回望 Gate 1'],[20.1,'04 · 降到正门外']
]);
export function tourPose(seconds,roofY,groundY,reducedMotion=false){
 const t=Math.max(0,Math.min(TOUR_DURATION,seconds)),go=ease(t,3.65,18.2);
 const x=FLIGHT_ROOF.x+(FLIGHT_LANDING.x-FLIGHT_ROOF.x)*go;
 const z=FLIGHT_ROOF.z+(FLIGHT_LANDING.z-FLIGHT_ROOF.z)*go;
 const crest=roofY+Math.max(0,34.1-roofY)*ease(t,.5,5.1)-3.2*ease(t,8.5,18.2);
 const y=crest+(groundY-crest)*ease(t,18.35,TOUR_DURATION);
 // Dolly out on the proven corridor, but look back into the site. Start along
 // the track diagonally (east stand on the right third), then hand the frame
 // to the planted south colonnade. These are gaze marks, never waypoints.
 const facade=ease(t,5.5,13.9);
 const tx=12-8*facade,tz=-16+52*facade;
 const ty=roofY-.72+(15.5-(roofY-.72))*facade;
 const leadYaw=Math.atan2(x-tx,z-tz);
 const leadPitch=Math.atan2(ty-y-1.68,Math.hypot(x-tx,z-tz));
 // Take over the gaze only after clearing the gate in plan. Both headings
 // are now on the same side of the atan2 seam: no gratuitous full orbit.
 const aim=ease(t,15.35,20.10),dx=x-gateCenter[0],dz=z-gateCenter[1];
 const gateYaw=Math.atan2(dx,dz);
 const gatePitch=Math.atan2(1.4+4.8*clamp01(y/20)-(y+1.68),Math.hypot(dx,dz));
 const yaw=leadYaw+(gateYaw-leadYaw)*aim,pitch=leadPitch+(gatePitch-leadPitch)*aim;
 return {x,y,z,yaw,pitch,roll:reducedMotion?0:.0105*Math.sin(Math.PI*ease(t,11.9,21.4)),chapter:tourChapters.findLastIndex(([s])=>s<=t)};
}
