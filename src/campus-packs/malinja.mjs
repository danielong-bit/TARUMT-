/**
 * Taman Bunga Raya / Jalan Malinja 2, outside Gate 2. Add AFTER the legacy
 * campus height pass, or preserve groups whose userData.leaveUnchanged is true.
 * The street profile is applied once by the calling terrain and movement fields.
 */
import {malinjaKit} from './malinja-kit.mjs';
import {addTerraces,HOME_START,HOME_PITCH,HOME_COUNT} from './malinja-homes.mjs';
import {addMalinjaStreet} from './malinja-street.mjs';
import {MALINJA_LANDING,malinjaPoint} from './malinja-profile.mjs';
export function installMalinja(T,a,{baseY=0,grade=null}={}){
 if(!Number.isFinite(baseY)||!a?.scene?.add||!T?.BufferGeometry)throw Error('Invalid Gate 2 scene or height');
 const k=malinjaKit(T,a,baseY);
 // Only the fan where the two roads meet is influenced by the campus DEM.
 // Sampling it here avoids rigid slabs cutting into the verge on a slope.
 k.apron=(r,s)=>grade?grade(...malinjaPoint(r,s))-baseY:0;
 const homes=addTerraces(k),parked=addMalinjaStreet(k);
 const end=HOME_START+HOME_PITCH*HOME_COUNT;
 const corners=[-21.47,21.47].flatMap(r=>[8.1,end].map(s=>malinjaPoint(r,s)));
 const xs=corners.map(q=>q[0]),zs=corners.map(q=>q[1]);
 const stats={...k.finish(),homes,parked};
 const zone={id:MALINJA_LANDING.id,displayName:MALINJA_LANDING.name,status:'photo-exterior',
      bounds:[Math.max(-97,Math.min(...xs)),Math.max(144,Math.min(...zs)),Math.min(-34,Math.max(...xs)),Math.min(196,Math.max(...zs))]};
 // Public walks only. If the guide supports an oriented footprint, prefer it
 // over the broad AABB at the southern edge of the rotated site.
 return {groups:k.groups,zones:[zone],stats};
}
