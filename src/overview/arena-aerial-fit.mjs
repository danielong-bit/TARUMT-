// Aerial-only fit against the Esri satellite image used by the existing editor
// (z19 imagery, Arena track outline approximately 55–57 by 96–99 game units).
// This is a compressed-model registration, not a measured construction survey.
// Leave the first-person roof, stairs, collisions and flight anchors unchanged.
import {skyPath} from '../sports-plan.mjs';
import {distanceToLine} from './perimeter.mjs';
export const ARENA_AERIAL=Object.freeze({sx:.90,sz:1.12,yaw:Math.PI/18,x:1.6,z:-1.4});
const {sx,sz,yaw,x:cx,z:cz}=ARENA_AERIAL,c=Math.cos(yaw),s=Math.sin(yaw);
export function arenaAerialPoint(x,z){return [cx+x*sx*c+z*sz*s,cz-x*sx*s+z*sz*c];}
export function arenaAerialBuilders(box,face){
 return {box(x,y,z,w,h,d,tint,a=0){const [X,Z]=arenaAerialPoint(x,z),u=Math.cos(a),v=Math.sin(a),W=Math.hypot(sx*u,sz*v),D=Math.hypot(sx*v,sz*u),bearing=yaw+Math.atan2(sz*v,sx*u);box(X,y,Z,w*W,h,d*D,tint,bearing);},
 face(a,b,c,d,tint){const p=([x,y,z])=>{const [X,Z]=arenaAerialPoint(x,z);return [X,y,Z];};face(p(a),p(b),p(c),d?p(d):null,tint);}};
}
export const arenaOutline=Array.from({length:65},(_,i)=>arenaAerialPoint(...skyPath(i,30.6)));
const DRIVE='arena-frontage-drive',WALK='arena-frontage-walk';
const nudge=x=>x<-29?0:Math.min(1,(x+29)/10);
export function fitArenaAerial(roads){
 // Refit only the northwest perimeter bend to clear the longer oval. All
 // previous road IDs and control-node counts remain stable for saved drafts.
 const west=roads.find(r=>r[3]==='gate1-to-library');
 if(west)west[1]=west[1].map(([x,z])=>[x,z-(z<-30?2.5*nudge(x):0)]);
 for(const r of roads)if(['arena-east','library-to-east'].includes(r[3])){
  // All three roads must still meet at the same exact shared junction.
  for(let i=0;i<r[1].length;i++)if(Math.hypot(r[1][i][0]-1.02,r[1][i][1]+54.4)<.01)r[1][i]=[1.02,-56.9];
 }
 const exit=roads.find(r=>r[3]==='gate6-dropoff')?.[1].at(-1)??[35.1,36.9];
 const start=west?.[1][0]??[-22.911,47.191];
 const pts=[start,[-15,50],[-9,52.2],[-2,53.4],[4,53.4],[9,51.3],[14,48.7],[18,45.8],[22,43],[26.5,40.3],[31,38.4],exit];
 roads.push(['road',pts,3.0,DRIVE]);
 // Covered pedestrian route next to the column line, beneath the roof lip
 // where the curve leaves insufficient room for an extra exposed footway.
 const sidewalk=Array.from({length:15},(_,i)=>arenaAerialPoint(...skyPath(i+5,29.2)));
 roads.push(['walk',[[start[0]+1.3,start[1]-2],[-15.2,42.0],...sidewalk,[30.5,33.9]],1.45,WALK]);
}
const mix=(a,b,t)=>a+(b-a)*t;
function samples(pts,step){
 const rows=[];let next=step/2;
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[u,v]=pts[i],dx=u-x,dz=v-z,L=Math.hypot(dx,dz);if(!L)continue;
  for(;next<L;next+=step){const f=next/L;rows.push({x:mix(x,u,f),z:mix(z,v,f),dx:dx/L,dz:dz/L});}next-=L;
 }return rows;
}
function overlaps(a,b){
 for(const p of [a,b])for(let i=0;i<2;i++){const q=p[i],r=p[i+1],axis=[r[1]-q[1],q[0]-r[0]],project=s=>s.map(v=>v[0]*axis[0]+v[1]*axis[1]),u=project(a),w=project(b);if(Math.max(...u)<=Math.min(...w)||Math.max(...w)<=Math.min(...u))return false;}return true;
}
function inside(x,z,ring){let yes=false;for(let i=1;i<ring.length;i++){const [a,b]=ring[i-1],[u,v]=ring[i];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes;}return yes;}
export function arenaFrontageParking(plan){
 const drive=plan.roads.find(r=>r[3]===DRIVE);if(!drive)return [];
 const publicRoads=plan.roads.filter(r=>['existing-jalan-malinja','malinja-bend'].includes(r[3]));
 const rows=[];for(const q of samples(drive[1],2.42)){
  // Perpendicular bays on the inner side where they do not overlap the
  // building, covered footpath, public road or the small corner throat.
  if(q.x<-15||q.x>31)continue;
  const depth=4.25,width=2.20,nx=q.dz,nz=-q.dx,off=drive[2]/2+depth/2+.14,x=q.x+nx*off,z=q.z+nz*off;
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+q.dx*a*width/2+nx*b*depth/2,z+q.dz*a*width/2+nz*b*depth/2]);
  if(corners.some(([u,v])=>inside(u,v,arenaOutline)||distanceToLine(u,v,arenaOutline)<.60||publicRoads.some(([,p,w])=>distanceToLine(u,v,p)<w/2+.25)))continue;
  if(rows.some(b=>overlaps(b.corners,corners)))continue;
  rows.push({x,z,w:width,d:depth,yaw:Math.atan2(-q.dz,q.dx),corners});
 }return rows;
}
export function arenaFrontageFence(plan,box,face,grade){
 const drive=plan.roads.find(r=>r[3]===DRIVE);if(!drive)return;
 const pub=plan.roads.filter(r=>['existing-jalan-malinja','malinja-bend'].includes(r[3]));
 const points=samples(drive[1],1.45).filter(q=>q.x>-5&&q.x<32).map(q=>[q.x-q.dz*1.78,q.z+q.dx*1.78]);
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];if([a,b].some(q=>pub.some(([,p,w])=>distanceToLine(...q,p)<w/2+.045)))continue;
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),y0=grade(...a),y1=grade(...b);if(L>2.5)continue;
  const p=(t,y)=>[mix(a[0],b[0],t),mix(y0,y1,t)+y,mix(a[1],b[1],t)];
  for(const at of [0,1]){const [x,y,z]=p(at,.76);box(x,y,z,.095,1.52,.095,'#657478');}
  for(const h of [.14,1.42])face(p(0,h),p(1,h),p(1,h+.035),p(0,h+.035),'#697773');
  const count=Math.ceil(L/.20);for(let k=1;k<count;k++){let [x,y,z]=p(k/count,.79);box(x,y,z,.025,1.24,.025,'#778582');}
  face(p(0,-.08),p(1,-.08),p(1,.14),p(0,.14),'#b8b7a8');
 }
}

// Roof service room: steel mesh is visible and one pedestrian gate leaf is
// swung 90 degrees clear of the opening. Do not close the actual game route.
// Satellite/aerial view: the small brick room sits on the field-side south
// apron, not on the distant east grandstand. The gate faces the playing field.
export const AERIAL_TRACK=Object.freeze({centerX:-4,halfStraight:14.5,inner:19.4,laneWidth:.54,lanes:8,pitchW:32,pitchD:50});
export function aerialTrackPath(i,r){
 const {centerX,halfStraight}=AERIAL_TRACK;const k=(i%64+64)%64;
 const [x,z]=skyPath(k,r),extra=halfStraight-12.5;
 return [x+centerX,k<24?z+extra:k<32?z*halfStraight/12.5:k<56?z-extra:z*halfStraight/12.5];
}
export const ROOF_GATE=Object.freeze({z:26.85,from:-7.0,to:-.6,open:[-4.65,-3.40],height:1.45});
export function roofServiceFence(box,face,H){
 const f=ROOF_GATE,dark='#647478',wire='#8f9c9b';
 // Actual south-apron utility room's compact footprint and brick finish.
 box(-3.8,H+1.48,29.8,4.45,2.96,4.3,'#b36d4e');
 box(-3.8,H+3.01,29.8,4.61,.13,4.47,'#c5c9c4');
 box(-3.8,H+1.11,27.638,1.16,2.22,.065,'#52636a');
 for(const y of [.32,.62,.92,1.22,1.52,1.82,2.12,2.42,2.72]){
  for(const x of [-5.48,-2.12])box(x,H+y,27.62,1.40,.022,.028,'#cc8c6d');
  for(const x of [-6.04,-1.56])box(x,H+y,29.8,.022,.022,4.25,'#cc8c6d');
 }
 const post=(x,z)=>box(x,H+f.height/2,z,.065,f.height,.065,dark);
 function panel(x,z,u,v){const dx=u-x,dz=v-z,L=Math.hypot(dx,dz);if(L<.02)return;
  const p=(t,y)=>[x+dx*t,H+y,z+dz*t];
  for(const h of [.12,f.height-.04])face(p(0,h),p(1,h),p(1,h+.04),p(0,h+.04),dark);
  const n=Math.ceil(L/.18);for(let i=1;i<n;i++){const t=i/n;box(x+dx*t,H+.75,z+dz*t,.018,1.28,.018,wire);}
  for(let h=.27;h<1.4;h+=.18)face(p(0,h),p(1,h),p(1,h+.018),p(0,h+.018),wire);
  post(x,z);post(u,v);
 }
 panel(f.from,f.z,f.open[0],f.z);panel(f.open[1],f.z,f.to,f.z);
 panel(f.from,f.z,f.from,32.15);panel(f.to,f.z,f.to,32.15);
 // Gate is open, swinging along the room's side of the fence, not the pitch.
 panel(f.open[0],f.z,f.open[0],f.z+(f.open[1]-f.open[0]));
}
