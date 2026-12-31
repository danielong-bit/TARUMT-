import {curbs,terrainMaterial} from './pavement.mjs';
import {isEastRamp,roundBends} from './approaches.mjs';
import {junctionPaint} from './junction.mjs';
import {terrainLevel,entrancePaint,perimeter,coveredWalk,railPath,distanceToLine} from './perimeter.mjs';
import {paintDrive} from './arena-drive.mjs';
import {roofEdge} from './arena-plan.mjs';
import {streetPaint} from './frontage.mjs';
import {districtStages} from './district.mjs';
import {gateLocal} from '../campus-packs/campus-road-plan.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {OFFICIAL_PARKING} from '../campus-packs/official-parking.mjs';
import {LOT_PLANS,bayCorners,parkingThroat} from '../campus-packs/official-parking-layout.mjs';

const extent=[-500,-352,1060,704];
const boundsOf=pts=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of pts){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}return [x0,x1,z0,z1];};
const nearPoly=(x,z,pts,[x0,x1,z0,z1],r)=>x>=x0-r&&x<=x1+r&&z>=z0-r&&z<=z1+r&&distanceToLine(x,z,pts)<r;

export function landscapeRoads(roads){
 return roads.map(r=>r[3]==='malinja-bend'?[r[0],[...r[1].slice(0,-1),[332,27]],r[2],r[3]]:r)
  .map(([kind,pts,width,id])=>[kind,kind==='road'?roundBends(pts,6):pts,width,id]);
}

// Grading depends only on the survey and the road plan, never on the
// procedural paint seed. Workers may run these two stages in parallel.
export function* landscapeGrid(T,roads,lite,face){
 const [left,top,w,d]=extent;
 const geo=new T.PlaneGeometry(w,d,lite?248:368,lite?164:244).rotateX(-Math.PI/2).translate(left+w/2,0,top+d/2);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){if((i&2047)===0)yield;p.setY(i,ground(p.getX(i),p.getZ(i)));}
 yield;
 geo.computeVertexNormals();
 yield* curbs(roads,terrainLevel({geometry:geo}),face);
 return geo;
}

export function* landscapeStages(T,plan,lite,rng,box,tree,face,streets,outerFace,cityGlow,createCanvas=()=>document.createElement('canvas')){
 const roads=landscapeRoads(plan.roads);
 const c=yield* landscapeCanvas(T,plan,lite,rng,box,tree,streets,outerFace,createCanvas,roads);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const geo=yield* landscapeGrid(T,roads,lite,face);
 return new T.Mesh(geo,terrainMaterial(T,tex,cityGlow));
}

export function* landscapeCanvas(T,plan,lite,rng,box,tree,streets,outerFace,createCanvas,roads){
 const [left,top,w,d]=extent,pixels=lite?2.75:3.75;
 const c=createCanvas();
 c.width=Math.round(w*pixels);c.height=Math.round(d*pixels);
 const g=c.getContext('2d',{willReadFrequently:true});
 g.scale(c.width/w,c.height/d);g.translate(-left,-top);
 g.lineCap='round';g.lineJoin='round';
 const path=pts=>{g.beginPath();for(const [x,z] of pts)g.lineTo(x,z);};
 const line=(pts,lw,fill,dash=[])=>{path(pts);g.lineWidth=lw;g.strokeStyle=fill;g.setLineDash(dash);g.stroke();if(dash.length)g.setLineDash([]);};
 const rect=(x,z,rw,rd,fill,a=0)=>{g.save();g.translate(x,z);if(a)g.rotate(-a);g.fillStyle=fill;g.fillRect(-rw/2,-rd/2,rw,rd);g.restore();};
 yield* districtStages(T,g,outerFace,path,function*(){
  for(let i=0;i<4700;i++){
   if((i&127)===0)yield;
   const x=rng()*660-250,z=rng()*310-155,r=1+rng()*13;
   g.fillStyle=i&1?'#53784708':'#f5dd9309';g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill();
  }
 });
 yield;
 for(const {x,z,w:rw,d:rd,yaw} of plan.wings)rect(x,z,rw+3.6,rd+3.6,'#ded6bf',yaw);
 for(const {x,z,width,depth} of plan.courts)rect(x,z,width+2.3,depth+2.7,'#d2c5aa');
 rect(70,-91,30.1,22,'#e3decc');
 path(roofEdge);g.closePath();g.fillStyle='#d5c8ae';g.fill();
 line([...roofEdge,roofEdge[0]],1.24,'#d5c8ae');
 const {index}=plan;
 for(const lot of OFFICIAL_PARKING.filter(l=>l.handling==='registered')){
  yield;
  path(lot.polygon);g.closePath();
  for(const ring of lot.holes){g.moveTo(...ring[0]);for(const p of ring)g.lineTo(...p);g.closePath();}
  g.fillStyle='#989c96';g.fill('evenodd');
  const throat=parkingThroat(lot);if(throat.length){path(throat);g.fill();}
 }
 rect(44.5,34.86,20.2,7.3,'#989c96',-.042);rect(53.7,31.95,11.4,9.65,'#989c96');
 const kerbed=roads.filter(r=>r[3]!=='gate4-lot'&&r[3]!=='court-parking');
 for(const [i,[,width,pts]] of streets.entries()){if((i&63)===0)yield;line(pts,width+1.7,'#f3f4f0');}
 for(const [kind,pts,width] of kerbed)line(pts,width+(kind==='road'?2.7:1),'#c2c8ad');
 for(const [kind,pts,width] of kerbed)line(pts,width+(kind==='road'?1.9:.58),'#f3efde');
 const motor=kerbed.filter(([kind])=>kind==='road');
 for(const [,pts,width] of motor)line(pts,width+.47,'#f3edd7');
 const taper=(e,col)=>{path([[329,20.5-e],[354.45,21.89-e],[354.45,27.49+e],[329,33.5+e]]);g.closePath();g.fillStyle=col;g.fill();};
 taper(.88,'#f3f4f0');
 const nearJ=pts=>pts.some(([x,z])=>(x+247)**2+(z+54)**2<441);
 for(const [,pts,width] of motor)line(pts,width,'#707b7a');
 for(const [i,[id,width,pts]] of streets.entries()){if((i&63)===0)yield;line(pts,width,isEastRamp(id)||nearJ(pts)?'#8b9594':width>=4.5?'#9ca8a9':'#b0babb');}
 for(const [,pts,width] of motor)line(pts,width-.54,'#8b9594');
 taper(0,'#8b9594');
 const [,aisle,aisleWidth]=roads.find(r=>r[3]==='gate4-lot');line(aisle,aisleWidth,'#8b9594');
 const [,parking,parkingWidth]=roads.find(r=>r[3]==='court-parking');line(parking,parkingWidth,'#8b9594');
 for(let j=0;j<6;j++)for(const x of [50.3,57.1])rect(x,28.6+1.35*j,2.91,.14,'#ede9da',.12);
 for(let i=0;i<12;i++)rect(36.25+i*1.26,32.9+i*.055,.14,2.23,'#ebe8db',-.18);
 g.lineCap='butt';
 for(const [i,[,width,pts]] of streets.entries())if(width>5){
  if((i&63)===0)yield;
  const lane=nearJ(pts)?pts.filter(([x,z])=>(x+247)**2+(z+54)**2>100):pts;
  if(lane.length>1)line(lane,.17,'#f4f3e8',[2.3,2.75]);
 }
 for(const [,pts,width,id] of motor){
  yield;
  const route=id==='melati-return'?pts.filter(([x])=>x>-238):id==='bus-loop'?pts.filter(([,z])=>z<124):
   id==='gate3-spur'?[[-208.6,-25.4],...pts.filter(([x])=>x>-210)]:pts;
  if(width<=4||id==='gate1-apron'||id==='arena-dropoff'||id==='gate6-dropoff'||id==='sri-rampai-edge'||id?.startsWith('east-parking'))continue;
  const vis=([x,z])=>id==='arena-east'?x<98:id==='east-campus'?z<51:id==='malinja-bend'?x<86||x>97:id==='library-to-east'?(x<117&&z<0)||(x>109&&z>-74):true;
  for(let i=0,st=0;i<=route.length;i++){
   if(i<route.length&&vis(route[i]))continue;
   if(i-st>1)line(route.slice(st,i),.22,'#f6f2df',[2.2,2.5]);
   st=i+1;
  }
 }
 for(const [,pts,,id] of motor){
  if(id!=='east-parking-return'&&id!=='sri-rampai-edge')continue;
  const i=pts.length>>1,[x,z]=pts[i],dx=pts[i+1][0]-pts[i-1][0],dz=pts[i+1][1]-pts[i-1][1],len=Math.hypot(dx,dz);
  if(len<.01)continue;
  const at=(u,v)=>[x+(dx*u-dz*v)/len,z+(dz*u+dx*v)/len];
  line([at(-1.9,0),at(1.5,0)],.31,'#f7f4e7');line([at(.15,-.74),at(1.55,0),at(.15,.74)],.32,'#f7f4e7');
 }
 streetPaint(g,line);entrancePaint(rect);junctionPaint(g,line);
 const threshold=roads.find(r=>r[3]==='hostel-threshold')[1],[cx,cz]=threshold[1],ang=Math.atan2(cz-threshold[0][1],cx-threshold[0][0]);
 for(let i=-4;i<=4;i++)rect(cx+i*.71*Math.cos(ang),cz+i*.71*Math.sin(ang),.39,2.25,'#fff3bd',-ang);
 const [gx,gz]=plan.gates[3].p,mk=(u,v)=>[gx-8.55+.6428*u+.766*v,gz+6.75+.766*u-.6428*v];
 for(const s of [-1,1]){
  line([mk(-4.8,s*4.7),mk(4.8,s*4.7)],.27,'#edbd56');
  line([mk(s*4.8,-4.7),mk(s*4.8,4.7)],.27,'#edbd56');
  line([mk(-4.8,s*4.7),mk(4.8,-s*4.7)],.23,'#edbd56');
 }
 for(const {number,p:[x,z],bearing:a} of plan.gates.slice(3)){
  const walk=number===5;
  for(const o of (walk?[-3.8,-3.2,-2.6]:[-4,-3.3,-2.6]))rect(x+Math.sin(a)*o,z+Math.cos(a)*o,walk?2.38:4.05,.29,walk?'#f6f2df':'#f6cc5f',a);
 }
 for(const {road,t} of index.crossings)for(let v=-road.half+.65;v<road.half-.25;v+=.83)line([road.at(t-1.32,v),road.at(t+1.32,v)],.4,'#fff9e8');
 const motorBounds=motor.map(([,pts,mw])=>[pts,mw/2,boundsOf(pts)]),aisleBox=boundsOf(aisle);
 const carCols=['#f4f2e9','#b9c2c7','#e5e8ec','#395579','#b54b48','#5c6972'];
 let bayN=0;
 for(const {bays} of LOT_PLANS)for(const bay of bays){
  if((bayN++&31)===0)yield;
  const {x,z,w:bw,d:bd,yaw}=bay;
  if(x>80&&x<140&&z>40&&z<56&&nearPoly(x,z,aisle,aisleBox,aisleWidth*.5+bd*.45))continue;
  if((x>320||x>80&&z>34)&&motorBounds.some(([pts,hw,bb])=>nearPoly(x,z,pts,bb,hw+Math.hypot(bw,bd)*.48)))continue;
  line(bayCorners(bay),.12,'#ede7d2');
  if(bw<2){
   if(x>97&&x<131&&z>43&&z<53&&Math.sin(x*47+z*17)>.05){
    const y=ground(x,z);
    box(x,y+.3,z,.49,.82,1.57,'#37444b',yaw);
    box(x,y+.76,z,.46,.23,1.12,Math.floor(x)%2?'#587998':'#913e35',yaw);
    box(x,y+.96,z-.53,.66,.085,.12,'#2d3538',yaw);
   }
   continue;
  }
  if(rng()<.28)continue;
  const color=carCols[Math.floor(rng()*6)],y=ground(x,z);
  rect(x+.33,z+.29,2.3,4.25,'#34494988',yaw);
  box(x,y+.44,z,1.77,1,Math.min(4,bd-.4),color,yaw);
  box(x,y+1,z,1.59,.64,2.52,'#405663',yaw);box(x,y+1.34,z,1.5,.12,1.72,color,yaw);
 }
 const edge=(u,v)=>gateLocal(u,v-.045*u);
 line([edge(-79,13.3),edge(-14,13.3)],1.07,'#c6c5b9');
 paintDrive(g,line);rect(-78.2,79.56,4.4,38.3,'#b0b3a9');
 yield;
 const cw=c.width,ch=c.height,sx=cw/w,sz=ch/d;
 const data=g.getImageData(0,0,cw,ch).data;
 const grass=(x,z)=>{const i=(Math.floor((z-top)*sz)*cw+Math.floor((x-left)*sx))*4;return data[i+1]>data[i]+6&&data[i+1]>data[i+2]+32;};
 const outside=(x,z)=>{const k=(Math.floor((z-top)*sz)*cw+Math.floor((x-left)*sx))*4;return data[k]>206&&data[k]<231&&data[k+1]>214&&data[k+2]>207&&data[k+2]<233;};
 yield;
 const stamp=createCanvas();stamp.width=stamp.height=64;
 const s=stamp.getContext('2d',{willReadFrequently:true}),grad=s.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#24372899');grad.addColorStop(.53,'#293e305a');grad.addColorStop(1,'#26352d00');
 s.fillStyle=grad;s.fillRect(0,0,64,64);
 const shade=(x,z,rx,rz=rx)=>g.drawImage(stamp,x-rx,z-rz,rx*2,rz*2);
 for(const {x,z,w:rw,d:rd,h,yaw} of plan.wings){
  yield;
  const co=Math.cos(yaw),si=Math.sin(yaw);
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*co*rw*.5+j*si*rd*.5,z+j*co*rd*.5-i*si*rw*.5]);
  g.beginPath();
  for(let i=0;i<4;i++){
   const a=pts[i],b=pts[(i+1)&3],dx=h*.47,dz=h*.29;
   if((b[0]-a[0])*dz-(b[1]-a[1])*dx>=0)continue;
   g.moveTo(...a);g.lineTo(...b);g.lineTo(b[0]+dx,b[1]+dz);g.lineTo(a[0]+dx,a[1]+dz);g.closePath();
  }
  g.fillStyle='#263a5260';g.fill();rect(x,z,rw+1.8,rd+1.8,'#24352e24',yaw);
 }
 g.lineCap='round';path(roofEdge.map(([x,z])=>[x+5,z+3.1]));g.fillStyle='#24344354';g.fill();
 for(const {x,z,width,depth} of plan.courts)rect(x+2.6,z+1.65,width+1,depth+.7,'#25374353');
 for(const {p:[x,z],bearing,number,span} of plan.gates){
  shade(x,z,span*.73,number===1?6:3);rect(x+2.2,z+1.5,span,number===1?6.3:3,'#23354045',bearing);
 }
 rect(-77,80.32,3.55,37.2,'#33424755');
 const green=['#619049','#87aa53','#4f8648','#73a447','#95b74f','#59833f','#799f46','#437a45'];
 const silver=['#e4ece8','#e6eeeb','#dde8e4','#edf2f1'],cells=new Map();
 const perimBox=boundsOf(perimeter),walkBox=boundsOf(coveredWalk),railBox=boundsOf(railPath);
 const gates3=plan.gates.slice(3);
 function plant(x,z,r,outer=false){
  const u=(x+19.04)*.848-(z-53.38)*.53,v=(x+19.04)*.53+(z-53.38)*.848;
  if((Math.abs(u)<11.5+r&&v>-8&&v<38)||(u>5-r&&u<60+r&&v>-9&&v<15.3+r))return;
  if(x>-41-r&&x<-31+r&&z>-61-r&&z<-40+r)return;
  if((x+251.36)**2+(z+50.88)**2<(14.7+r)**2)return;
  if((x+92.6)**2+(z-127.4)**2<(r+9)**2||(x+213.18)**2+(z+24.14)**2<(r+7.3)**2)return;
  if(gates3.some(({p,span})=>(x-p[0])**2+(z-p[1])**2<(span/2+r+1.5)**2))return;
  const fits=outer?outside:grass,cl=r*.77;
  if(!fits(x,z)||!fits(x-cl,z)||!fits(x+cl,z)||!fits(x,z-cl)||!fits(x,z+cl))return;
  if(nearPoly(x,z,perimeter,perimBox,r+.66)||nearPoly(x,z,coveredWalk,walkBox,r+1.65)||nearPoly(x,z,railPath,railBox,r+1.62))return;
  if(plan.wings.some(wg=>Math.abs(wg.x-x)<wg.w/2+r&&Math.abs(wg.z-z)<wg.d/2+r))return;
  const ix=Math.floor(x/5),iz=Math.floor(z/5),key=ix*512+iz;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const list=cells.get(key+i*512+j);
   if(list)for(const [a,b,rad] of list)if((x-a)**2+(z-b)**2<((rad+r)*.76)**2)return;
  }
  let bucket=cells.get(key);if(!bucket)cells.set(key,bucket=[]);bucket.push([x,z,r]);
  let sd=Math.imul(Math.round(x*73+z*2001),2246822519);
  const rnd=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296);
  if(outer)r*=.68;
  const pal=outer?silver:green,y=ground(x,z),height=r*(1.35+rnd()*.48),tint=pal[Math.floor(rnd()*pal.length)];
  g.globalAlpha=outer?.38:.93;shade(x,z,r*1.08);shade(x+.67*r,z+.49*r,r*1.41,r*1.34);g.globalAlpha=1;
  if(r>1.2)box(x,y+height*.4,z,.23,height+1,.23,outer?'#a8b3b0':'#715e43');
  tree(x,y+height,z,r,r*(.93+rnd()*.31),r*(.9+rnd()*.15),tint,rnd()*6);
 }
 function avenue(pts,width,step,outer=false){
  let next=step*.45;
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,len=Math.hypot(dx,dz);
   if(len<.01)continue;
   for(;next<len;next+=step)for(const side of [-1,1]){
    const l=side*(width*.5+(outer?2.9:3.18));
    plant(x+(dx*next+dz*l)/len,z+(dz*next-dx*l)/len,(outer?1.46:1.55)+rng()*.47,outer);
   }
   next-=len;
  }
 }
 yield;
 for(const [kind,pts,width,id] of roads){
  yield;
  if(kind==='road'||/gate1-arena|library-south|east-campus/.test(id))avenue(pts,width,3.78);
 }
 for(let j=0;j<11;j++){plant(-104+j*3.7,15.9,1.66);plant(-28.6,19-j*3.9,1.53);plant(-73-j*3.8,-58.6,1.81);}
 for(let i=0;i<730;i++){
  if((i&31)===0)yield;
  const x=rng()*636-237,z=rng()*302-148;
  if(!grass(x,z))continue;
  const dense=(x>104&&x<178&&z<14)||z<-125||x<-198;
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
  for(let j=0;j<4;j++)plant(x+rng()*11,z+rng()*11,1.8+rng()*1.66,true);
 }
 for(const side of [-1,1])for(let j=0;j<(side===1?3:23);j++){
  const [x,z]=gateLocal(side*8.7,3.4+j*.47);
  tree(x,ground(x,z)+.65,z,.53,.43+rng()*.23,.53,j%3?'#658341':'#769451',rng()*6);
 }
 for(const {x,z,type} of plan.trees??[]){
  const y=ground(x,z),r=type==='green'?2.4:1.85;
  shade(x,z,r*1.65);box(x,y+1.5,z,.28,3.4,.28,'#705540');
  tree(x,y+3.45,z,r,r*1.13,r,type==='green'?'#377750':'#e1b945');
 }
 yield;
 const img=g.getImageData(0,0,cw,ch),bytes=img.data;
 let gs=(rng()*4294967296)|0;
 for(let row=0;row<bytes.length;row+=1048576){
  yield;
  const end=Math.min(bytes.length,row+1048576);
  for(let i=row;i<end;i+=4){
   gs=Math.imul(1664525,gs)+1013904223|0;
   const k=((gs>>>24)*(8/256)-4)|0;
   bytes[i]+=k;bytes[i+1]+=k;bytes[i+2]+=k;
  }
 }
 yield;
 g.putImageData(img,0,0);
 g.save();path(perimeter);g.closePath();g.rect(left,top,w,d);g.clip('evenodd');
 g.globalCompositeOperation='destination-out';
 const outsideMask=createCanvas();outsideMask.width=w;outsideMask.height=d;
 const m=outsideMask.getContext('2d',{willReadFrequently:true});
 m.fillStyle='#000';m.fillRect(0,0,w,d);m.translate(-left,-top);
 m.globalCompositeOperation='destination-out';m.lineJoin='round';
 m.beginPath();for(const pt of perimeter)m.lineTo(...pt);m.closePath();m.fill();
 for(const mw of [76,58,44,32,20,10]){m.lineWidth=mw;m.globalAlpha=.23;m.stroke();}
 g.globalAlpha=.81;g.drawImage(outsideMask,left,top,w,d);g.restore();
 yield;
 return c;
}
