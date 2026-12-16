/**
 * A representative East Campus tutorial room, not a surveyed SC room or
 * circulation diagram. See SC-TUTORIAL.md for evidence and uncertainties.
 * No gameplay camera teleport: the stair, gallery and doorway are continuous.
 */
import {teachingFurniture} from './sc-writing-room.mjs';
const floor=4.21,ceil=7.45,inner=-19.21,outer=-21.19,front=3.60,turnDepth=1.72;
const stone='#b9b6aa',chalk='#e7e3d8',metal='#4d565c',aluminium='#a6b2b4';
const mid=(a,b)=>(a+b)*.5;
// Share the existing East map place as a SECOND visit, never a new place pin.
export const SC_TUTORIAL_VISIT=Object.freeze({
 key:'sc-tutorial',site:'Casuarina Café',detail:'Illustrative tutorial room',
 label:'SC · Tutorial example',supportId:'sc-tutorial-room',
 x:267.956,z:-49.259,yaw:-Math.PI/2,pitch:.14
});
export function withScTutorial(nodes,field){
 if(!field?.ids?.includes(SC_TUTORIAL_VISIT.supportId)||nodes.some(n=>n.key===SC_TUTORIAL_VISIT.key))return nodes;
 return Object.freeze([...nodes,SC_TUTORIAL_VISIT]);
}
const study=Object.freeze({id:'sc-tutorial-room',displayName:'SC · Tutorial example',status:'map-only'});
const gallery=Object.freeze({id:'sc-tutorial-way',displayName:'SC · Illustrative upper walk',status:'map-only'});
export function scTutorialCaption(id){
 return id===SC_TUTORIAL_VISIT.supportId?study:id?.startsWith('sc-tutorial-')?gallery:null;
}

// Original ground blockers spanned every storey. Preserve each footprint and
// cap it below the upper slab. Only opt into this with a vertical mover.
export function cafeLevel(b,a){
 const block=(x,z,w,d,yaw=0)=>a.block(...b.point(x,z),w,d,yaw,
  {minY:-.15,maxY:floor-.04,gradeAnchor:b.point(0,0)});
 const wall=(x,y,z,w,h,d,hex,yaw=0)=>{b.put(x,y,z,w,h,d,hex,yaw);block(x,z,w,d,yaw);};
 return {...b,block,wall};
}
function stair(b,support,block){
 // Two flights which share a mid-landing, with a usable walk under the
 // returning flight. All heights are relative to the same SC terrace anchor.
 const apron=.075,rise=(floor-apron)/24,half=apron+12*rise,pitch=front/12;
 const west=-22.18,seam=-20.20,east=-18.22,span=1.98;
 const landing=(id,x0,x1,z0,z1,y,depth)=>{
  const x=mid(x0,x1),z=mid(z0,z1),w=x1-x0,d=z1-z0;
  b.put(x,y-depth/2,z,w,depth,d,stone);
  support(id,x,z,w,d,y);
 };
 landing('toe',west,seam,front,5.46,apron,.15);
 landing('turn',west,east,-turnDepth,0,half,.177);
 landing('bridge',seam,-18.18,front,5.31,floor,.23);
 // Slightly inset deck bearing; no open crack along the gallery/flight seams.
 b.put(-18.20,3.986,1.8,.045,.22,3.6,stone);
 block(outer,front/2,span,front,-.12,apron); // Reject 'ground' inside the solid lower flight.
 for(let i=0;i<24;i++){
  const up=i>=12,x=up?inner:outer,z=(up?i-11.5:11.5-i)*pitch;
  const y=apron+(i+1)*rise,h=up?.205:y+.052;
  b.put(x,y-h*.5,z,span,h,pitch,stone);
  b.put(x,y+.003,z+(up?-1:1)*(pitch*.5-.031),1.846,.006,.049,'#6d7270');
  support('step-'+(i+1),x,z,span,pitch,y);
 }
 // A continuous soffit carries the separate upper treads; the clear height
 // under its lowest corner still accommodates a standing crossing below.
 b.put(inner,mid(half,floor)-.109,front/2,span-.04,.166,
   Math.hypot(front,floor-half),stone,0,-Math.atan2(floor-half,front));
 const guard=(x0,z0,y0,x1,z1,y1,minY)=>{
  const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz);
  const at=(t,h)=>[x0+t*dx,y0+t*(y1-y0)+h,z0+t*dz];
  for(const ht of [.33,.647,.96])b.beam(at(0,ht),at(1,ht),ht===.96?.061:.033,aluminium);
  const posts=Math.ceil(length/.91);
  for(let j=0;j<=posts;j++)b.beam(at(j/posts,-.09),at(j/posts,.961),.041,metal);
  block(mid(x0,x1),mid(z0,z1),Math.abs(dx)+.055,Math.abs(dz)+.055,minY,Math.max(y0,y1)+.98);
 };
 for(const x of [west+.048,seam-.047])guard(x,front,apron+.09,x,0,half+.09,-.1);
 for(const x of [seam+.047,east-.048])guard(x,0,half+.09,x,front,floor+.09,half-.156);
 for(const x of [west+.048,east-.048])guard(x,-turnDepth+.042,half+.09,x,0,half+.09,half-.155);
 guard(west+.048,-turnDepth+.042,half+.09,east-.048,-turnDepth+.042,half+.09,half-.155);
 guard(seam+.047,front,floor+.09,seam+.047,5.266,floor+.09,3.87);
 guard(seam+.047,5.266,floor+.09,-17.912,5.266,floor+.09,3.87);
 // Fill the central cheek. The high and low handrails at the throat do not
 // imply a crossing between two differently elevated stair contacts.
 block(seam,front*.5,.12,front,-.1,floor+1.06);
 for(const [x,z,h] of [[seam+.055,5.21,floor-.21],[west+.11,-1.59,half-.17],[east-.11,-1.59,half-.17]]){
  b.put(x,h*.5-.024,z,.183,h+.048,.183,stone);block(x,z,.183,.183,-.10,h);
 }
 // Direction over the stair mouth is readable when approaching from SC's walk.
 for(const x of [west+.06,seam-.06]){
  b.put(x,1.476,3.736,.062,2.917,.062,metal);block(x,3.736,.062,.062,-.10,3.0);
 }
 b.put(outer,2.733,3.736,1.928,.508,.08,metal);
 b.word('TUTORIAL ROOM    ↑|Illustrative',outer,2.733,3.78,1.91,.486,'#2b5255','#f6f4e8',0,'faculty');
}

export function scTutorial(T,b,a){
 const gradeAnchor=b.point(0,0);
 const support=(id,u,v,w,d,y)=>{
  const [x,z]=b.point(u,v);
  // At a mathematically shared tread edge, select the upper visible surface
  // whether approaching uphill or down, not the previous support by chance.
  a.support({id:'sc-tutorial-'+id,x,z,w,d,y,priority:24+y,gradeAnchor});
 };
 const block=(x,z,w,d,minY=4.04,maxY=7.454)=>
   a.block(...b.point(x,z),w,d,0,{minY,maxY,gradeAnchor});
 stair(b,support,block);
 // Full gallery is supported; the remainder of the block stays a sealed shell.
 support('gallery',-.16,4.375,36.04,1.87,floor);
 support('room',-13.33,-.69,9.06,8.26,floor);
 block(0,5.34,35.87,.246,4.02,5.22);
 for(let i=-4;i<=4;i++)if(i!==0)block(i*4.4,5.23,.43,.53);
 block(4.53,-.69,26.66,8.26);
 block(17.819,4.4,.071,1.982,4,5.28);
 b.put(17.819,4.716,4.4,.071,1.026,1.982,'#96897b');
 b.put(17.819,5.229,4.4,.13,.075,1.982,chalk);
 const west=-17.86,east=-8.8,north=-4.82,south=3.44;
 const roomW=east-west,roomD=south-north,cx=mid(west,east),cz=mid(north,south);
 const top=ceil-floor;
 b.put(cx,ceil-.025,cz,roomW,.05,roomD,chalk);
 b.put(west+.069,floor+top/2,cz,.138,top,roomD,chalk);
 block(west+.069,cz,.138,roomD);
 // Looking toward +X: windows at left, entry to right. The room and gallery
 // share the existing upper slab; the only doorway is cut all the way through.
 const doorX=-10.028,doorW=1.414;
 block(cx,north+.074,roomW,.148);
 block(mid(west,doorX-doorW/2),south-.074,doorX-doorW/2-west,.148);
 block(mid(east,doorX+doorW/2),south-.074,east-doorX-doorW/2,.148);
 const white='#f1efe3',rose='#d6bec0',grey='#ada9a0',cedar='#98705b';
 for(const side of [-1,1]){
  const z=side===1?south-.074:north+.074;
  const end=side===1?doorX-doorW/2:east;
  const x=mid(west,end),w=end-west;
  b.put(x,4.737,z,w,1.054,.148,chalk);
  b.put(x,7.226,z,w,.448,.148,chalk);
  b.put(x,4.701,z-side*.079,w,.978,.025,rose);
  b.put(x,4.268,z-side*.096,w,.116,.035,grey);
  b.put(x,5.244,z,w,.062,.312,aluminium);
  const n=side===1?7:10,unit=(w-.30)/n;
  for(const edge of [west+.075,end-.075])b.put(edge,6.133,z,.15,1.744,.148,chalk);
  for(let i=0;i<n;i++){
   const u=west+.15+(i+.5)*unit;
   b.put(u-unit/2,6.122,z,.048,1.803,.102,aluminium);
   b.put(u,6.694,z,unit,.048,.106,aluminium);
   b.put(u,6.874,z,unit-.04,.311,.055,'#bec5c6');
   if(side===1||![1,4,8].includes(i))
     b.put(u,5.963,z,unit-.04,1.406,.049,i%2?'#bec2c1':'#c1c4c1');
   else {
    // A few genuinely open panes retain parallax to the surrounding campus.
    for(const s of [-1,1])b.put(u+s*(unit/2-.056),5.968,z,.032,1.42,.111,metal);
    b.put(u,5.315,z,unit-.081,.059,.104,metal);
   }
  }
 }
 // Recessed entry, high fixed transom, thresholds and a fully open door leaf.
 const jamb=(east-doorX-doorW/2);
 b.put(east-jamb/2,5.83,south-.074,jamb,top,.148,chalk);
 b.put(doorX,6.965,south-.074,doorW,.97,.148,chalk);
 b.put(doorX,6.625,south-.064,doorW-.091,.248,.035,'#acbcbc');
 b.put(doorX,6.465,south-.066,doorW,.062,.228,metal);
 for(const s of [-1,1])b.put(doorX+s*doorW/2,5.386,south-.067,.078,2.352,.219,metal);
 b.put(doorX,4.215,3.374,doorW,.01,.196,aluminium);
 b.put(doorX+.664,5.326,2.694,.063,2.221,1.25,cedar);
 b.put(doorX+.598,5.235,2.174,.112,.063,.15,aluminium);
 block(doorX+.657,2.694,.088,1.25);
 b.word('TUTORIAL ROOM|Representative',doorX,7.045,3.456,1.371,.397,'#2a5054','#f5efe1',0,'faculty');
 for(const k of [-1,1]){
  const x=k===1?east-.017:west+.156;
  b.put(x,4.711,cz,.029,1.0,roomD-.31,rose);
  b.put(x-k*.014,4.278,cz,.034,.129,roomD-.31,grey);
 }
 // Fine flush joints. Neither this nor door trim counts as a virtual step.
 for(let i=1;i<15;i++)b.put(west+i*.6,floor+.0017,cz,.007,.0034,roomD-.245,'#999890');
 for(let i=1;i<14;i++)b.put(cx,floor+.0017,north+i*.6,roomW-.22,.0034,.007,'#999890');
 teachingFurniture(T,b,a,block,floor);
}
