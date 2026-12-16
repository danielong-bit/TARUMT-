import {campusProfile} from '../campus-height.mjs';
import {fitVtarApron} from './vtar-apron.mjs';
// South-facing exterior: July 2026 diagram + VTAR photos, not a surveyed plan.
// The pale low eave and glazing are visible from the forecourt. The rooftop
// rack (red V, blue TAR) and canopy survived between Aug 2023 and Mar 2026.
// No public interior is established, and these openings are closed surfaces.
export const VTAR_ORIGIN=Object.freeze([1289.5,788.6,0]);
const sand='#d3b79b',cream='#ded5be',soffit='#b6ab96',trim='#ad9683';
const stripe='#51473f',metal='#666a60',notGlass='#303630',brick='#815546';
const strokes=[
 [[0,.86,.13,.97],[.13,.97,.27,.01],[.27,.01,.82,.93],[.82,.93,.96,.90]],
 [[0,.94,1,.94],[.50,.91,.50,0]],
 [[.03,0,.49,.93],[.49,.93,.98,0],[.20,.33,.80,.33]],
 [[.10,.02,.10,.94],[.10,.94,.69,.94],[.69,.94,.91,.73],[.91,.73,.69,.51],[.10,.51,.69,.51],[.45,.51,.96,0]]
];
function rack(b,x,roof,z){
 const steel='#594e48',width=4.88;
 for(const y of [.13,.63,1.13,1.62])b.put(x,roof+y,z,width,.043,.063,steel);
 for(let i=0;i<6;i++)b.put(x+(i-2.5)*.965,roof+.88,z,.047,1.77,.067,steel);
 const tint=['#a23830','#29588b','#29588b','#29588b'];
 strokes.forEach((letter,i)=>{
  for(const [x0,y0,x1,y1] of letter){
   const w=.90,h=1.68,dx=(x1-x0)*w,dy=(y1-y0)*h;
   b.put(x+(i-1.5)*1.14+(x1+x0-1)*w/2,roof+.05+(y1+y0)*h/2,z+.073,
    Math.hypot(dx,dy)+.043,i===0?.128:.16,.092,tint[i],0,0,Math.atan2(dy,dx));
  }
 });
}
export function installVtarFrontage(T,a,kit){
 const b=kit.local(...VTAR_ORIGIN);
 if(!a.highRelief)return vtarFrontage(b);
 const anchor=campusProfile(...b.point(0,0)),datum=campusProfile(...b.point(.50,2.21));
 const rigid=kit.local(...VTAR_ORIGIN,datum-anchor,true);
 fitVtarApron(T,a,b,datum);
 vtarFrontage(rigid,{floor:(u,v)=>campusProfile(...b.point(u,v))-datum});
}
export function vtarFrontage(b,{floor}={}){
 // The six original obstacle rectangles stay exactly put on both grades.
 // The visible apron is grade-following; only the flat fallback keeps its
 // former slab. A single datum fixes windows, beams and the roof sign.
 if(!floor)b.slab(0,.54,34.06,9.44,'#aea795',.079);
 const post=(x,z,top,diameter,hex,plinth=false)=>{
  const h=floor?floor(x,z)+.046:.030;
  if(plinth)b.cylinder(x,h+.065,z,.39,.174,.39,'#aca798');
  const lower=h+(plinth?.094:0);
  b.cylinder(x,(top+lower)/2,z,diameter,top-lower,diameter,hex);
 };
 b.block(0,0,32.47,6.41);
 b.block(-13.41,7.84,5.61,9.27);
 b.put(0,1.88,-.06,32.47,3.76,6.29,cream);
 b.put(-13.41,1.81,7.84,5.61,3.62,9.27,cream);
 b.put(0,3.83,0,32.82,.18,6.68,stripe);
 b.put(0,4.03,0,33.11,.23,6.94,sand);
 b.put(-13.41,3.66,7.84,5.96,.23,9.32,sand);
 b.put(-13.41,3.83,7.84,6.11,.10,9.48,trim);
 b.put(0,3.81,3.478,32.91,.19,.229,trim);
 b.put(0,4.16,3.49,33.02,.076,.106,'#bea38a');
 // At the entrance, the broad glazed bank is on the viewer's left. Backing
 // and a dark reception line give a shallow read without an accessible room.
 b.put(-8.28,1.53,3.209,8.57,2.74,.094,notGlass);
 for(const [x,w] of [[-11.05,2.73],[-8.27,2.74],[-5.47,2.77]]){
  b.pane(x,1.53,3.319,w,2.72,.13,'#323b37');
 }
 for(const x of [-12.58,-3.98])post(x,3.264,3.30,.32,sand);
 b.put(-8.26,.17,3.382,8.83,.18,.264,'#c9beac');
 b.put(.50,1.55,3.236,8.80,2.99,.114,'#242b26');
 for(const x of [-2.37,.20,2.77])b.pane(x,1.42,3.315,2.44,2.60,.09,'#252d27');
 b.put(6.02,1.55,3.259,1.58,2.97,.16,brick);
 for(const x of [8.31,10.62])b.pane(x,1.55,3.268,2.18,2.44,.117,'#353c39');
 b.put(12.92,1.53,3.237,1.83,2.95,.13,brick);
 b.put(.50,3.36,3.267,10.18,.25,.4,soffit);
 // Continuous canopy above the existing path; narrow framing reads from
 // underneath. The creamy panels approximate translucent polycarbonate
 // without per-panel alpha sorting or an extra draw group.
 const cx=.50,back=3.44,front=7.82,span=11.72,high=3.54,low=3.31;
 const theta=Math.atan2(high-low,front-back),panelTilt=(high-low)/Math.sin(theta);
 for(let i=0;i<9;i++){
  const x=cx+(i-4)*span/9;
  b.put(x,(high+low)/2+.045,(front+back)/2,span/9-.045,.070,panelTilt,'#d9cc9c',0,theta);
 }
 for(let i=0;i<=9;i++){
  const x=cx+(i/9-.5)*span;
  b.beam([x,high,back],[x,low,front],.093,metal);
 }
 for(let j=0;j<=4;j++){
  const k=j*.25;
  b.put(cx,high+(low-high)*k,back+(front-back)*k,span+.14,.095,.083,metal);
 }
 b.put(cx,low-.060,front+.041,span+.19,.127,.108,'#a79d82');
 for(const x of [-4.19,5.19])for(const z of [3.84,7.119]){
  const rear=z<4,top=rear?3.517:3.344;
  b.block(x,z,.39,.39);
  post(x,z,top,rear?.365:.247,rear?sand:metal,true);
 }
 for(const x of [-4.19,5.19])b.beam([x,2.94,7.119],[x,3.373,6.57],.072,metal);
 rack(b,.49,4.16,3.11);
 // Short yellow marks on the original slab, not a claim about the full lot.
 if(!floor)for(const x of [-1.44,2.44])b.put(x,.094,4.51,.075,.018,1.25,'#b9a34e');
}
