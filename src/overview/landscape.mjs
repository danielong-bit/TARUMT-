import {curbs,terrainMaterial} from './pavement.mjs';
import {isEastRamp,roundBends} from './approaches.mjs';
import {junctionPaint} from './junction.mjs';
import {terrainLevel,entrancePaint,perimeter,coveredWalk,railPath,distanceToLine} from './perimeter.mjs';
import {streetPaint} from './frontage.mjs';
import {districtStages} from './district.mjs';
import {gateLocal} from '../campus-packs/campus-road-plan.mjs';
import {libraryOverviewGrade} from './library-approach.mjs';
import {arenaFrontageParking} from './arena-aerial-fit.mjs';
import {OFFICIAL_PARKING} from '../campus-packs/official-parking.mjs';
import {LOT_PLANS,bayCorners,parkingThroat} from '../campus-packs/official-parking-layout.mjs';

// Paint on the height field itself. No near-coplanar road decals on slopes.
const extent=[-500,-352,1060,704];
export function* landscapeStages(T,plan,lite,rng,box,tree,face,streets,outerFace,cityGlow,createCanvas=()=>document.createElement('canvas')){
 const ground=libraryOverviewGrade(plan);
 const [left,top,w,d]=extent, pixels=lite?2.75:3.75;
 const c=createCanvas();
 c.width=Math.round(w*pixels);c.height=Math.round(d*pixels);
 const g=c.getContext('2d',{willReadFrequently:true});
 g.scale(c.width/w,c.height/d);g.translate(-left,-top);
 g.lineCap='round';g.lineJoin='round';
 function path(points){
  g.beginPath();
  for(const [x,z] of points)g.lineTo(x,z);
 }
 function line(points,width,fill,dash=[]){
  path(points);g.lineWidth=width;g.strokeStyle=fill;g.setLineDash(dash);g.stroke();g.setLineDash([]);
 }
 function rect(x,z,width,depth,fill,angle=0){
  g.save();g.translate(x,z);g.rotate(-angle);g.fillStyle=fill;
  g.fillRect(-width/2,-depth/2,width,depth);g.restore();
 }
 function patch(x,z,r,fill){
  g.fillStyle=fill;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill();
 }
 yield* districtStages(T,g,outerFace,path,function*(){
  for(let i=0;i<4700;i++){
   if((i&127)===0)yield;
   const x=rng()*660-250,z=rng()*310-155;
   patch(x,z,1+rng()*13,i%2?'#53784708':'#f5dd9309');
  }
 });
 yield;
 for(const {x,z,w,d,yaw} of plan.wings)rect(x,z,w+3.6,d+3.6,'#ded6bf',yaw);
 for(const {x,z,width,depth} of plan.courts)rect(x,z,width+2.3,depth+2.7,'#d2c5aa');
 rect(70,-91,30.1,22,'#e3decc');
 line([[0,-12.5],[0,12.5]],64,'#ded5bc');
 const {index}=plan;
 const roads=plan.roads.map(r=>{
  if(r[3]==='malinja-bend')return [r[0],[...r[1].slice(0,-1),[332,27]],r[2],r[3]];
  return r;
 }).map(([kind,pts,width,id])=>[kind,kind==='road'?roundBends(pts,6):pts,width,id]);
 for(const lot of OFFICIAL_PARKING.filter(l=>l.handling==='registered')){
  yield;
  path(lot.polygon);g.closePath();
  for(const ring of lot.holes){g.moveTo(...ring[0]);for(const p of ring)g.lineTo(...p);g.closePath();}
  g.fillStyle='#989c96';g.fill('evenodd');
  const throat=parkingThroat(lot);if(throat.length){path(throat);g.fill();}
 }
 // Parking areas share the carriageway edge at their entrances.
 rect(44.5,34.86,20.2,7.3,'#989c96',-.042);
 rect(53.7,31.95,11.4,9.65,'#989c96');
 const arenaBays=arenaFrontageParking(plan);
 for(const b of arenaBays)rect(b.x,b.z,b.w+.06,b.d+.15,'#969c96',b.yaw);
 const kerbed=roads.filter(r=>!['gate4-lot','court-parking'].includes(r[3]));
 // One pass per surface across both datasets keeps kerbs out of junctions.
 for(const [i,[,width,pts]] of streets.entries()){
  if((i&63)===0)yield;
  line(pts,width+1.7,'#f3f4f0');
 }
 for(const [kind,pts,width] of kerbed)line(pts,width+(kind==='road'?2.7:1),'#c2c8ad');
 for(const [kind,pts,width] of kerbed)line(pts,width+(kind==='road'?1.9:.58),'#f3efde');
 const motor=kerbed.filter(([kind])=>kind==='road');

 for(const [,pts,width] of motor)line(pts,width+.47,'#f3edd7');
 // Transition from the broad schematic frontage to the divided district road.
 function taper(extra,color){
  g.beginPath();
  for(const [x,z] of [[329,20.5-extra],[354.45,21.89-extra],[354.45,27.49+extra],[329,33.5+extra]])g.lineTo(x,z);
  g.closePath();g.fillStyle=color;g.fill();
 }
 taper(.88,'#f3f4f0');
 const nearJunction=pts=>pts.some(([x,z])=>Math.hypot(x+247,z+54)<21);
 for(const [,pts,width] of motor)line(pts,width,'#707b7a');
 for(const [i,[id,width,pts]] of streets.entries()){
  if((i&63)===0)yield;
  line(pts,width,isEastRamp(id)||nearJunction(pts)?'#8b9594':width>=4.5?'#9ca8a9':'#b0babb');
 }
 for(const [,pts,width] of motor)line(pts,width-.54,'#8b9594');
 taper(0,'#8b9594');
 const [,aisle,aisleWidth]=roads.find(r=>r[3]==='gate4-lot');
 line(aisle,aisleWidth,'#8b9594');
 const [,parking,parkingWidth]=roads.find(r=>r[3]==='court-parking');
 line(parking,parkingWidth,'#8b9594');
 for(let j=0;j<6;j++)for(const x of [50.3,57.1])rect(x,28.6+1.35*j,2.91,.14,'#ede9da',.12);
 for(const b of arenaBays)line([...b.corners,b.corners[0]],.105,'#eae6ce');
 for(let i=0;i<12;i++)rect(36.25+i*1.26,32.9+i*.055,.14,2.23,'#ebe8db',-.18);
 g.lineCap='butt';
 for(const [i,[,width,pts]] of streets.entries())if(width>5){
  if((i&63)===0)yield;
  // Interrupt the centreline inside the junction, including the turning arms.
  const lane=nearJunction(pts)?pts.filter(([x,z])=>Math.hypot(x+247,z+54)>10):pts;
  if(lane.length>1)line(lane,.17,'#f4f3e8',[2.3,2.75]);
 }
 for(const [,pts,width,id] of motor){
  yield;
  // Do not carry dashed markings through the two gate thresholds.
  const route=id==='melati-return'?pts.filter(([x])=>x> -238):id==='bus-loop'?pts.filter(([,z])=>z<124):
   id==='gate3-spur'?[[-208.6,-25.4],...pts.filter(([x])=>x> -210)]:pts;
  // The short aisles, turnouts and ramp have no two-way centreline.
  if(width<=4||id==='gate6-dropoff'||id==='sri-rampai-edge'||id?.startsWith('east-parking'))continue;
  // Split at gaps so a dash never bridges the keep-clear box or the
  // single-lane hostel road, even after dragging a road control point.
  const visible=([x,z])=>{
   if(id==='arena-east')return x<98;
   if(id==='east-campus')return z<51;
   if(id==='malinja-bend')return x<86||x>97;
   if(id==='library-to-east')return (x<117&&z<0)||(x>109&&z> -74);
   return true;
  };
  let start=0;
  for(let i=0;i<=route.length;i++){
   if(i<route.length&&visible(route[i]))continue;
   if(i-start>1)line(route.slice(start,i),.22,'#f6f2df',[2.2,2.5]);
   start=i+1;
  }
 }
 // Direction arrows follow each aisle's editable centreline.
 for(const [,pts,,id] of motor){
  if(id!=='east-parking-return'&&id!=='sri-rampai-edge')continue;
  const i=Math.floor(pts.length/2);
  const [x,z]=pts[i],dx=pts[i+1][0]-pts[i-1][0],dz=pts[i+1][1]-pts[i-1][1];
  const length=Math.hypot(dx,dz);
  if(length<.01)continue;
  const at=(u,v)=>[x+(dx*u-dz*v)/length,z+(dz*u+dx*v)/length];
  line([at(-1.9,0),at(1.5,0)],.31,'#f7f4e7');
  line([at(.15,-.74),at(1.55,0),at(.15,.74)],.32,'#f7f4e7');
 }
 streetPaint(g,line);
 entrancePaint(rect);
 junctionPaint(g,line);
 // The hostel crossing runs perpendicular to the tangent of the bend.
 const threshold=roads.find(r=>r[3]==='hostel-threshold')[1];
 const [cx,cz]=threshold[1],angle=Math.atan2(cz-threshold[0][1],cx-threshold[0][0]);
 for(let i=-4;i<=4;i++)rect(cx+i*.71*Math.cos(angle),cz+i*.71*Math.sin(angle),.39,2.25,'#fff3bd',-angle);
 // Keep-clear box on Jalan Malinja under the Gate 4 approach.
 const [gx,gz]=plan.gates[3].p;
 const marker=(u,v)=>[gx-8.55+.6428*u+.766*v,gz+6.75+.766*u-.6428*v];
 for(const side of [-1,1]){
  line([marker(-4.8,side*4.7),marker(4.8,side*4.7)],.27,'#edbd56');
  line([marker(side*4.8,-4.7),marker(side*4.8,4.7)],.27,'#edbd56');
  line([marker(-4.8,side*4.7),marker(4.8,-side*4.7)],.23,'#edbd56');
 }
 // Bars across the access lanes, with a clear gap at each canopy.
 for(const {number,p:[x,z],bearing:a} of plan.gates.slice(3)){
  const walk=number===5;
  for(const offset of (walk?[-3.8,-3.2,-2.6]:[-4,-3.3,-2.6])){
   rect(x+Math.sin(a)*offset,z+Math.cos(a)*offset,walk?2.38:4.05,.29,walk?'#f6f2df':'#f6cc5f',a);
  }
 }
 for(const {road,t} of index.crossings){
  for(let v=-road.half+.65;v<road.half-.25;v+=.83)line([road.at(t-1.32,v),road.at(t+1.32,v)],.4,'#fff9e8');
 }
 for(const {bays} of LOT_PLANS)for(const bay of bays){
  yield;
  const {x,z,w,d,yaw}=bay;
  if(x>80&&x<140&&z>40&&z<56&&distanceToLine(x,z,aisle)<aisleWidth*.5+d*.45)continue;
  if((x>320||x>80&&z>34)&&motor.some(([,pts,width])=>distanceToLine(x,z,pts)<width/2+Math.hypot(w,d)*.48))continue;
  line(bayCorners(bay),.12,'#ede7d2');
  if(w<2){
   // Motorcycle-scale spaces in the lot beside Gate 4.
   if(x>97&&x<131&&z>43&&z<53&&Math.sin(x*47+z*17)>.05){
    const y=ground(x,z);
    box(x,y+.3,z,.49,.82,1.57,'#37444b',yaw);
    box(x,y+.76,z,.46,.23,1.12,Math.floor(x)%2?'#587998':'#913e35',yaw);
    box(x,y+.96,z-.53,.66,.085,.12,'#2d3538',yaw);
   }
   continue;
  }
  if(rng()<.28)continue;
  const color=['#f4f2e9','#b9c2c7','#e5e8ec','#395579','#b54b48','#5c6972'][Math.floor(rng()*6)];
  const y=ground(x,z);
  rect(x+.33,z+.29,2.3,4.25,'#34494988',yaw);
  box(x,y+.44,z,1.77,1,Math.min(4,d-.4),color,yaw);
  box(x,y+1,z,1.59,.64,2.52,'#405663',yaw);box(x,y+1.34,z,1.5,.12,1.72,color,yaw);
 }
 // Reserve the gate fence and the shelter slab.
 const edge=(u,v)=>gateLocal(u,v-.045*u);
 for(const [lo,hi] of [[-79,-14],[14,36]])line([edge(lo,13.3),edge(hi,13.3)],1.07,'#c6c5b9');


 rect(-78.2,79.56,4.4,38.3,'#b0b3a9');
 // Use the painted footprints as an exclusion mask for the tree scatter.
 yield;
 const data=g.getImageData(0,0,c.width,c.height).data;
 function grass(x,z){
  const i=(Math.floor((z-top)*c.height/d)*c.width+Math.floor((x-left)*c.width/w))*4;
  return data[i+1]>data[i]+6&&data[i+1]>data[i+2]+32;
 }
 yield;
 const stamp=createCanvas();stamp.width=stamp.height=64;
 const s=stamp.getContext('2d',{willReadFrequently:true}),grad=s.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#24372899');grad.addColorStop(.53,'#293e305a');grad.addColorStop(1,'#26352d00');
 s.fillStyle=grad;s.fillRect(0,0,64,64);
 function shade(x,z,rx,rz=rx){g.drawImage(stamp,x-rx,z-rz,rx*2,rz*2);}
 for(const {x,z,w,d,h,yaw} of plan.wings){
  yield;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*c*w*.5+j*s*d*.5,z+j*c*d*.5-i*s*w*.5]);
  // Project the roof and its four sides together so overlaps stay a single tone.
  g.beginPath();
  for(let i=0;i<4;i++){
   const a=pts[i],b=pts[(i+1)%4],dx=h*.47,dz=h*.29;
   if((b[0]-a[0])*dz-(b[1]-a[1])*dx>=0)continue;
   g.moveTo(...a);g.lineTo(...b);g.lineTo(b[0]+dx,b[1]+dz);g.lineTo(a[0]+dx,a[1]+dz);g.closePath();
  }
  g.fillStyle='#263a5260';g.fill();
  rect(x,z,w+1.8,d+1.8,'#24352e24',yaw);
 }
 g.lineCap='round';line([[7,-7],[7,19]],63,'#24344361');
 for(const {x,z,width,depth} of plan.courts)rect(x+2.6,z+1.65,width+1,depth+.7,'#25374353');
 for(const {p:[x,z],bearing,number,span} of plan.gates){
  shade(x,z,span*.73,number===1?6:3);
  rect(x+2.2,z+1.5,span,number===1?6.3:3,'#23354045',bearing);
 }
 rect(-77,80.32,3.55,37.2,'#33424755');
 const green=['#619049','#87aa53','#4f8648','#73a447','#95b74f','#59833f','#799f46','#437a45'];
 const silver=['#e4ece8','#e6eeeb','#dde8e4','#edf2f1'];
 const cells=new Map();
 function localRandom(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 }
 function outside(x,z){
  const k=4*(Math.floor((z-top)*c.height/d)*c.width+Math.floor((x-left)*c.width/w));
  return data[k]>206&&data[k]<231&&data[k+1]>214&&data[k+2]>207&&data[k+2]<233;
 }
 function plant(x,z,r,blossom=false,outer=false){
  const u=(x+19.04)*.848-(z-53.38)*.53,v=(x+19.04)*.53+(z-53.38)*.848;
  if(Math.abs(u)<11.5+r&&v> -8&&v<38)return;
  if(Math.hypot(x+251.36,z+50.88)<14.7+r)return;
  if(plan.gates.slice(3).some(({p,span})=>Math.hypot(x-p[0],z-p[1])<span/2+r+1.5))return;
  if(Math.hypot(x+92.6,z-127.4)<r+9||Math.hypot(x+213.18,z+24.14)<r+7.3)return;
  const fits=outer?outside:grass,clear=r*.77;
  if(!fits(x,z)||!fits(x-clear,z)||!fits(x+clear,z)||!fits(x,z-clear)||!fits(x,z+clear))return;
  if(distanceToLine(x,z,perimeter)<r+.66||distanceToLine(x,z,coveredWalk)<r+1.65||distanceToLine(x,z,railPath)<r+1.62)return;
  if(plan.wings.some(w=>Math.abs(w.x-x)<w.w/2+r&&Math.abs(w.z-z)<w.d/2+r))return;
  const ix=Math.floor(x/5),iz=Math.floor(z/5),key=ix*512+iz;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   for(const [a,b,rad] of cells.get(key+i*512+j)??[]){
    if(Math.hypot(x-a,z-b)<(rad+r)*.76)return;
   }
  }
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push([x,z,r]);
  const random=localRandom(Math.imul(Math.round(x*73+z*2001),2246822519));
  if(outer)r*=.68;
  const palette=outer?silver:blossom?['#f59eac','#f9b2b7','#ed8997']:green;
  const y=ground(x,z),height=r*(1.35+random()*.48),tint=palette[Math.floor(random()*palette.length)];
  g.globalAlpha=outer?.38:.93;
  shade(x,z,r*1.08);shade(x+.67*r,z+.49*r,r*1.41,r*1.34);
  g.globalAlpha=1;
  if(r>1.2)box(x,y+height*.4,z,.23,height+1,.23,outer?'#a8b3b0':'#715e43');
  tree(x,y+height,z,r,r*(.93+random()*.31),r*(.9+random()*.15),tint,random()*6);
 }
 // Space plantings by distance along the entire street, including curves.
 function avenue(pts,width,step,outer=false,flower=false){
  let next=step*.45;
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,len=Math.hypot(dx,dz);
   if(len<.01)continue;
   for(;next<len;next+=step)for(const side of [-1,1]){
    const l=side*(width*.5+(outer?2.9:3.18));
    plant(x+(dx*next+dz*l)/len,z+(dz*next-dx*l)/len,
     (outer?1.46:1.55)+rng()*.47,flower&&side===1,outer);
   }
   next-=len;
  }
 }
 yield;
 for(const [kind,pts,width,id] of roads){
  yield;
  if(kind==='road'||/gate1-arena|library-south|east-campus/.test(id)){
   avenue(pts,width,3.78,false,/gate1-to-library|red-bricks-front|library-south|a-dropoff/.test(id));
  }
 }
 // Preserve the marked bend as a clear pedestrian route; blossoms stay to
 // the outside instead of obscuring the stair treads.
 if(plan.roads.some(r=>r[3]==='library-redline-ramp')){plant(-15.7,-60.8,1.86,true);plant(-15.9,-66.5,1.58,true);}
 for(let j=0;j<11;j++){
  plant(-104+j*3.7,15.9,1.66,true);
  plant(-28.6,19-j*3.9,1.53,true);
  plant(-73-j*3.8,-58.6,1.81,true);
 }
 // Small groves leave open lawns between the avenues.
 for(let i=0;i<730;i++){
  if((i&31)===0)yield;
  const x=rng()*636-237,z=rng()*302-148;
  if(!grass(x,z))continue;
  const dense=(x>104&&x<178&&z<14)||z< -125||x< -198;
  for(let j=0;j<(dense?20:5);j++){
   const a=rng()*Math.PI*2,v=rng()*(dense?16:7);
   plant(x+Math.cos(a)*v,z+Math.sin(a)*v,(dense?2.35:1.47)+rng()*(dense?1.85:1.07));
  }
 }
 for(const [,width,pts] of streets)if(width>=4.5){avenue(pts,width,6.3,true);yield;}
 for(let i=0;i<670;i++){
  if((i&31)===0)yield;
  const x=left+15+rng()*(w-30),z=top+15+rng()*(d-30);
  if(!outside(x,z))continue;
  for(let j=0;j<4;j++)plant(x+rng()*11,z+rng()*11,1.8+rng()*1.66,false,true);
 }
 for(const side of [-1,1])for(let j=0;j<23;j++){
  const [x,z]=gateLocal(side*8.7,3.4+j*.47);
  tree(x,ground(x,z)+.65,z,.53,.43+rng()*.23,.53,j%3?'#658341':'#769451',rng()*6);
 }
 for(const {x,z,type} of plan.trees??[]){
  const y=ground(x,z),r=type==='green'?2.4:1.85;
  shade(x,z,r*1.65);
  box(x,y+1.5,z,.28,3.4,.28,'#705540');
  tree(x,y+3.45,z,r,r*1.13,r,({green:'#377750',pink:'#f8a2af',gold:'#e1b945'})[type]);
 }
 // Finer random variation in grass, paving and asphalt, with stable mip levels.
 yield;
 const img=g.getImageData(0,0,c.width,c.height);
 const bytes=img.data;
 for(let row=0;row<bytes.length;row+=524288){
  yield;
  const end=Math.min(bytes.length,row+524288);
  for(let i=row;i<end;i+=4){
   const k=(rng()-.5)*8;
   bytes[i]+=k;bytes[i+1]+=k;bytes[i+2]+=k;
  }
 }
 yield;
 g.putImageData(img,0,0);
 // Store a soft exterior mask in the otherwise unused opacity channel.
 // Keep the public approach road and the signal junction legible.
 g.save();path(perimeter);g.closePath();g.rect(left,top,w,d);g.clip('evenodd');
 g.globalCompositeOperation='destination-out';
 // Use the fill shadow of the outside polygon to feather the edge.
 const outsideMask=createCanvas();
 outsideMask.width=w;outsideMask.height=d;
 const m=outsideMask.getContext('2d',{willReadFrequently:true});
 m.fillStyle='#000';m.fillRect(0,0,w,d);
 m.translate(-left,-top);
 m.globalCompositeOperation='destination-out';m.lineJoin='round';
 m.beginPath();for(const pt of perimeter)m.lineTo(...pt);m.closePath();m.fill();
 for(const width of [76,58,44,32,20,10]){
  m.lineWidth=width;m.globalAlpha=.23;m.stroke();
 }
 g.globalAlpha=.81;g.drawImage(outsideMask,left,top,w,d);
 g.restore();
 yield;
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const geo=new T.PlaneGeometry(w,d,lite?248:368,lite?164:244).rotateX(-Math.PI/2).translate(left+w/2,0,top+d/2);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  if((i&2047)===0)yield;
  p.setY(i,ground(p.getX(i),p.getZ(i)));
 }
 yield;
 geo.computeVertexNormals();
 const terrain=new T.Mesh(geo,terrainMaterial(T,tex,cityGlow));
 yield* curbs(roads,terrainLevel(terrain),face);
 return terrain;
}
