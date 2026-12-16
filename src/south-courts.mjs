// TAR UMT / KL South Courts. The gate-side barrel vault and the map's
// eastern basketball symbol denote ONE court, never a hall plus a duplicate
// pitch. V7's registered Court 1 and its solids stay on the campus axes,
// independent of the driveway. Flat/legacy builds retain the old Gate frame.
import {courtBatches} from './south-court-buffers.mjs';
import {courtSurface,attachPaint} from './south-court-skin.mjs';
import {hoop,volleySet,stormScatter} from './south-court-fixtures.mjs';
import {shelter,benches,grill} from './south-court-shell.mjs';

export const GATE_VAULT=Object.freeze({x:-19.20,z:6.95,width:13.1,depth:14.40,eave:4.28,rise:2.65});
// The north road bend consumes part of the mapped rectangle. Fit a shorter,
// narrower envelope beside volleyball; do not pave over the bus lane.
export const FOYER_VAULT=Object.freeze({x:-39.93,z:58.70,width:8.16,depth:14.40,eave:4.28,rise:2.65});
export const SOUTH_FLOORS=[
 ['west-full',535,824,11,18],['north-volley',576,773,11,16],
 ['south-volley',576,836,11,18],['west-half',527,874,9,10]
];
const cool=0x35516e,brick=0xa84935;
export function installGateCourt(T,a,gx,gz){
 if(a.highRelief===true){
  const fit=api=>basketball(T,api,FOYER_VAULT,0,0,true);
  return a.withCampusAxes?a.withCampusAxes(fit):fit(a);
 }
 return basketball(T,a,GATE_VAULT,gx,gz,false);
}
function basketball(T,a,g,gx,gz,registered){
 const w=courtBatches(T,a,'Gate basketball',gx+g.x,gz+g.z,registered?[g.x,g.z]:undefined);
 const {rect}=w;
 attachPaint(w,a,{isGate:true});
 const half=g.width/2;
 shelter(w,{x:0,z0:-g.depth/2,z1:g.depth/2,half,eave:g.eave,rise:g.rise,scheme:'east'});
 // The legacy west shift avoided the Gate hedge. The fitted court has
 // a narrow west bleacher and an entry bay opposite the volleyball link.
 const centre=registered ? .44 : -2.46;
 rect('shade',registered?0:-.38,.001,0,registered?g.width+.16:12.23,.127,14.43,0x9d9e94);
 courtSurface(w,'basket',centre,0,6.64,14.26);
 for(const s of [-1,1]){
  hoop(w,centre,s*6.57,-s);
  grill(w,centre,s*7.143,2.78,2.01,false);
  const seat=s*(registered?4.46:3.64);
  benches(w,-half+.14,seat,4.01,-1,s<0?cool:brick);
  grill(w,-half+.06,seat,4.20,1.89);
 }
 if(registered)gateWalk(w,half);else streetHood(w,g);
 stormScatter(w,centre,0,6.64,14.26,77761);
 const stats=w.finish();return {...stats,hoops:2,roof:g};
}
function streetHood(w,g){
 const {rect,rod,block}=w;
 // Preserve the street-side lean-to and slim supports at the same stations.
 // Their soffit clears a standing player, rather than clipping a 1.75m head.
 const fascia=0xc6c8bf;
 rect('shade',0,2.14,7.73,g.width+.43,.115,1.39,fascia);
 rect('frame',0,2.13,8.44,g.width+.44,.13,.046,0x868c84);
 rect('ceramic',0,.012,7.73,g.width+.13,.117,1.19,0xa9a793);
 for(let i=0;i<8;i++){
  const u=(i/7-.5)*(g.width-.39);
  rect('steel',u,1.07,8.15,.084,2.14,.09,0x878f8c);
  rod('frame',[u,1.82,8.15],[u,2.08,7.85],.041,0x888d8a);
  block(u,8.15,.087,.096,'rain hood post');
 }
}
// The 2026 aerial shows a pale pedestrian cover on the Gate side, not
// another opaque court wall. This short attached run is a fitted detail.
function gateWalk(w,half){
 const {rect,rod,quad,block}=w;
 const a=-3.00,b=7.50,span=b-a,mid=(a+b)/2,width=1.41,edge=half+width;
 const rib=(t,z)=>[half+t*width,2.23+.23*Math.sin(Math.PI*t),z];
 for(let i=0;i<8;i++){
  const t=i/8,u=(i+1)/8;
  quad('shade',rib(t,a),rib(t,b),rib(u,b),rib(u,a),i%2?0xd7d4bf:0xdedbca);
 }
 rect('ceramic',half+.71,.012,mid,1.35,.117,span,0xb3ad99);
 for(const x of [half+.036,edge-.036])rect('frame',x,2.21,mid,.072,.10,span,0x737b75);
 for(const z of [-2.74,-.87,2.48,5.02]){
  const x=edge-.09;
  rect('steel',x,1.10,z,.084,2.2,.09,0x7f8888);
  block(x,z,.087,.096,'rain hood post');
  rod('frame',[x,1.97,z],[x-.37,2.20,z],.043,0x888d8a);
 }
 for(const z of [a+.02,-.87,2.48,5.02,b-.02]){
  rod('frame',[half,2.2,z],[edge,2.2,z],.051,0x888d8a);
  for(let i=0;i<6;i++)rod('frame',rib(i/6,z),rib((i+1)/6,z),.036,0x85837a);
 }
}

export function installSouthCourts(T,a,map){
 const [[,px,py,bw,bd],[,vx,vy,vw,vd],[,sx,sy,sw,sd],[,hx,hy,hw,hd]]=SOUTH_FLOORS;
 const [bx,bz]=map(px,py),[x,nz]=map(vx,vy),[,sz]=map(sx,sy),[tx,tz]=map(hx,hy);
 const grouped=a.highRelief===true;
 const clusters=[];
 function fresh(label,anchor){
  const batch=courtBatches(T,a,label,x,60,grouped?anchor:undefined);
  attachPaint(batch,a);clusters.push(batch);return batch;
 }
 let w=fresh(grouped?'West full court':'West and volleyball',[bx,bz]);
 const rect=(...args)=>w.rect(...args);
 const ux=bx-x,uz=bz-60;
 // West full court: a matching arched shed with the slate central panel,
 // pink strips and the low open, rain-sheltered bleacher side.
 shelter(w,{x:ux,z0:uz-8.88,z1:uz+8.88,half:5.37,eave:5.45,rise:2.24,scheme:'west'});
 courtSurface(w,'basket',ux,uz,bw,bd);
 for(const s of [-1,1]){
  hoop(w,ux,uz+s*8.24,-s);
  grill(w,ux,uz+s*8.81,5.09,2.21,false);
  const seat=uz+s*4.71;
  rect('ceramic',ux-5.57,.006,seat,1.2,.123,5.88,0xa3a092);
  benches(w,ux-6.10,seat,5.74,-1,s<0?cool:brick);
  grill(w,ux-6.12,seat,5.86,2.23);
 }
 stormScatter(w,ux,uz,bw,bd,19101);

 if(grouped)w=fresh('Covered volleyball',[x,60]);
 // Two pitches share the long barrel roof. Structural endwall set back
 // from the northern arc of the bus loop; do not move the road or its curb.
 shelter(w,{x:0,z0:-16.12,z1:20.63,half:5.32,eave:5.68,rise:2.06,scheme:'volley'});
 const north=nz-60,south=sz-60;
 for(const [q,width,depth,side] of [[north,vw,vd,1],[south,sw,sd,-1]]){
  courtSurface(w,'volley',0,q,width,depth,0);
  volleySet(w,0,q,side);
  const length=q===north?3.88:4.88;
  for(const m of [-1,1]){
   const seat=q+m*(length/2+1.82);
   benches(w,-5.29,seat,length,-1,m<0?cool:brick);
   grill(w,-5.30,seat,length+.04,2.43);
   // Begin the first panel at the steel post to keep a real north-east
   // pedestrian gate on the diagonal Arena-to-parking approach. Movement
   // and the renderer use the same interval; there is no phantom cut-out.
   const gap=q===north&&m<0?1.425:0;
   grill(w,5.27,seat+gap/2,length-.19-gap,2.42);
  }
  stormScatter(w,0,q,width,depth,side<0?7607:7423);
 }
 // Keep the transverse covered link clear across the gap between pitches.
 for(const z of [-16.08,20.54])grill(w,0,z,5.67,2.29,false);
 const mid=(north+vd/2+south-sd/2)/2;
 rect('ceramic',0,.024,mid,10.68,.081,sz-nz-(vd+sd)/2-.04,0xa1a197);
 for(let i=0;i<3;i++)rect('frame',0,.066,mid+(i-1)*1.03,10.6,.003,.018,0x797f7b);

 if(grouped)w=fresh('West half court',[tx,tz]);
 // Single outdoor 3×3 half court. No invented canopy or second backboard.
 const hX=tx-x,hZ=tz-60;
 courtSurface(w,'half',hX,hZ,hw,hd);
 hoop(w,hX-4.07,hZ,1,true);
 grill(w,hX-4.4,hZ,7.46,2.32);
 stormScatter(w,hX,hZ,hw,hd,9329);
 const stats={meshes:0,triangles:0,bytes:0,collision:[]};
 for(const batch of clusters){
  const b=batch.finish();for(const field of ['meshes','triangles','bytes'])stats[field]+=b[field];
  stats.collision.push(...b.collision);
 }
 return {...stats,hoops:3,nets:2,shelters:2,openHalfCourt:true};
}
