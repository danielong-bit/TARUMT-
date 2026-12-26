import {overviewFence,crossingBars} from '../arena-frontage-plan.mjs';
import {gateLocal as gate} from '../campus-packs/campus-road-plan.mjs';
import {bayCount,bayPoint,bayDepth,promenade} from './arena-access.mjs';
import {groundedCompact} from '../campus-packs/parked-compact-pose.mjs';
import {buildArenaMark} from '../arena-mark.mjs';

const charcoal='#34434a',stone='#e8e4da',ivory='#fcf5df';
const parked=[[0,0,3],[2,1,4],[3,2,3],[5,0,1],[7,2,5],[8,3,3]];

export function paintDrive(g,line){
 // The pale walk continues behind the bays to the eastern court path.
 line(promenade,2.08,'#e7dfc9');
 const strip=(pts,color)=>{g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fillStyle=color;g.fill();};
 const pad=(u,v,U,V,color)=>strip([gate(u,v),gate(U,v),gate(U,V),gate(u,V)],color);
 pad(6.9,7.65,13,11.85,'#8b9594');
 pad(11.35,3.9,22.5,7.65,'#b67e65');
 pad(12.1,3.85,22.5,7.12,'#cfab91');
 pad(14.35,4.85,22.5,7.66,'#878885');
 strip([bayPoint(0),bayPoint(0,bayDepth),bayPoint(bayCount,bayDepth),bayPoint(bayCount)],'#817f79');
 for(let i=0;i<=bayCount;i++)line([bayPoint(i),bayPoint(i,bayDepth)],.16,ivory);
 line([bayPoint(0,bayDepth),bayPoint(bayCount,bayDepth)],.16,ivory);
 for(const [i] of parked)line([bayPoint(i+.56,.37),bayPoint(i+.56,3.16)],1.77,'#2532326b');
 // Short white approach bar and a turn arrow, then a clear throat at the gate.
 line([gate(13,8.04),gate(13,11.45)],.18,ivory);
 for(const [u,v,end] of crossingBars)line([gate(u,v),gate(end,v)],.294,ivory);
 for(const u of [17,38.21]){
  line([gate(u+1.5,9.75),gate(u-1.24,9.75)],.23,ivory);
  line([gate(u-.35,9.15),gate(u-1.29,9.75),gate(u-.35,10.35)],.23,ivory);
 }
 for(const run of overviewFence){
  line(run,.84,'#b7b5a6');
  line(run,.58,'#48594a');
 }
 // Keep the sign in grass, between the pedestrian approach and forecourt.
 strip([[8.35,-5.1],[17,.92],[13.22,4.83],[8.35,4.03]].map(p=>gate(...p)),'#95ac59');
}

// Use the same tyre grounding as moving campus cars. The frontage is
// compressed, so sample each wheel on the terrain after scaling its offset.
export function parkedCar(face,level,x,z,yaw,variant,tone,scale=.79){
 const surface=(u,v)=>level(x+scale*u,z+scale*v)/scale;
 const writer={face(points,color){
  const p=points.map(([a,b,c])=>[x+a*scale,b*scale,z+c*scale]);
  for(let i=2;i<p.length;i++)face(p[0],p[i-1],p[i],null,color);
 }};
 groundedCompact(writer,null,0,0,yaw,variant,tone,surface);
}

function edges(points,pitch,emit){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const len=Math.hypot(dx,dz),n=Math.ceil(len/pitch),yaw=Math.atan2(-dz,dx);
  for(let j=0;j<n;j++){
   const at=t=>[a[0]+dx*(j+t)/n,a[1]+dz*(j+t)/n];
   emit(at,len/n,yaw,j===n-1&&i===points.length-1);
  }
 }
}
export function* arenaDrive(T,scene,box,face,level,gateYaw){
 const part=(u,v,y,w,h,d,col)=>{const [x,z]=gate(u,v);box(x,level(x,z)+y,z,w,h,d,col,gateYaw);};
 function kerb(points){
  let k=0;
  edges(points,.92,(at,len,yaw)=>{
   const [x,z]=at(.5);
   box(x,level(x,z)-.02,z,len+.012,.28,.19,k++%2?charcoal:ivory,yaw);
  });
 }
 kerb([gate(8.22,3.96),gate(8.58,6.47),gate(9.06,7.19),gate(9.84,7.57),gate(14.31,7.57),gate(14.31,4.75),gate(22.5,4.75),bayPoint(0,bayDepth),bayPoint(bayCount,bayDepth)]);
 for(const run of overviewFence)kerb(run.map(([x,z],i)=>[x-(i===0?.32:.23),z-.59]));
 // Concrete piers and vertical metal bars keep the public road separate.
 for(const run of overviewFence)edges(run,2.78,(at,len,yaw,last)=>{
  function put(t,y,w,h,d,col){
   const [x,z]=at(t);
   box(x,level(x,z)+y,z,w,h,d,col,yaw);
  }
  for(const t of last?[0,1]:[0]){
   put(t,.89,.34,2.24,.36,stone);put(t,2.03,.44,.11,.45,ivory);
  }
  put(.5,.09,len,.76,.24,'#bcbeb4');
  for(const h of [.54,1.77])put(.5,h,len,.07,.084,charcoal);
  for(let j=1;j<11;j++)put(j/11,1.16,.048,1.26,.05,'#56666b');
  put(.5,.33,len,.49,.55,'#62733b');
 });
 for(const [index,variant,color] of parked){
  yield;
  parkedCar(face,level,...bayPoint(index+.5,bayDepth*.5),gateYaw,variant,color);
 }
 const [x,z]=gate(12.37,.84);
 const mark=buildArenaMark(T,scene,x,level(x,z)-.34,z,gateYaw-.77);
 mark.scale.setScalar(.66);
 // Planting beds sit behind the curb, leaving the approach to the lobby free.
 for(let j=0;j<17;j++){
  const h=.31+.054*Math.cos(j*5.11),u=9.18+j*.28;
  part(u,3.43,h/2,.31,h,.8,j%3?'#677f30':'#80983a');
 }
 for(let j=0;j<13;j++){
  const u=11.2+j*.33,h=.39+.06*Math.cos(j*3.4);
  part(u,1.08+(u-12)*.22,h*.5,.39,h,.48,j%3?'#728937':'#697f3b');
 }
 // The projecting glazed roofs have cantilevered timber ribs and supports
 // behind the through path. There are no posts in the drop-off lane.
 for(const [u,start,depth,width] of [[18.17,-10.59,17.52,7.65],[48.15,-3.43,10.78,6.52]]){
  yield;
  const mid=start+depth/2;
  part(u,mid,3.84,width,.126,depth,'#627775');
  for(let i=-3;i<=3;i++){
   const a=u+width*i/6;
   part(a,mid,3.63,.15,.33,depth+.18,'#8d5232');
   part(a,mid,3.93,.078,.066,depth+.08,'#c5b5a3');
  }
  for(let i=0;i<6;i++)part(u,start+(i+.5)*depth/6,3.75,width+.12,.13,.095,charcoal);
  for(const side of [-1,1]){
   part(u+side*width*.42,start+depth*.3,1.63,.48,3.97,.53,stone);
   part(u+side*width*.42,mid,3.4,.13,.07,depth*.74,'#f5d598');
  }
 }
 for(const u of [11.7,13.05,14.35]){
  part(u,7.25,.46,.085,.93,.085,charcoal);
  for(const y of [.23,.62])part(u,7.25,y,.092,.18,.092,ivory);
 }
 // No-entry sign faces inbound drivers. Access is from the east.
 const [X,Z]=gate(12.68,6.88),h=level(X,Z);
 part(12.68,6.88,.765,.092,1.64,.092,charcoal);
 const disc=new T.Mesh(new T.CylinderGeometry(.52,.52,.078,24),new T.MeshLambertMaterial({color:'#cc2629'}));
 disc.position.set(X,h+1.93,Z);disc.rotation.set(Math.PI/2,gateYaw-1.22,0,'YXZ');scene.add(disc);
 const a=gateYaw-1.22;
 box(X+.056*Math.sin(a),h+1.93,Z+.056*Math.cos(a),.74,.14,.02,ivory,a);
}
