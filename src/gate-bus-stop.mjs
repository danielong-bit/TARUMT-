// User's circled Arena frontage aligns with the existing recurve BAS paint,
// not the previous fixture apron near the legacy-road seam.
import {gateLocal} from './campus-packs/campus-road-plan.mjs';
export const publicGateStop=Object.freeze({ref:'KL162',osm:9465569674,start:12.6,station:19.3,end:26});
export const publicGateWalk=Object.freeze({offset:8.71,half:1.02,top:.155,end:28});
const seam=u=>gateLocal(38,12.97-u);

// Positive lateral is the Arena side. Bridge from the old straight footway
// to the existing curved road shoulder without moving the road or its paint.
export function publicGateWalkPoint(q,t,lateral=0){
 if(t<0)return gateLocal(38+t,12.97-lateral-.045*t);
 const to=q.at(t,publicGateWalk.offset+lateral);
 if(t>=7)return to;
 const from=seam(lateral),base=q.at(0,publicGateWalk.offset+lateral),f=t/7;
 const keep=1-f*f*(3-2*f);
 return [to[0]+(from[0]-base[0])*keep,to[1]+(from[1]-base[1])*keep];
}
export function buildGateBusStop(T,a,q){
 const {scene,block,sign}=a,W=publicGateWalk;
 const mat=a.mat??((name,color)=>new T.MeshStandardMaterial({name,color,roughness:.87}));
 const geo=a.box?null:new T.BoxGeometry();
 const box=a.box??((x,y,z,w,h,d,m,yaw)=>{
  const ob=new T.Mesh(geo,m);ob.position.set(x,y,z);ob.scale.set(w,h,d);ob.rotation.y=yaw;scene.add(ob);return ob;
 });
 const pos=[],uv=[],idx=[],n=Math.ceil(W.end/.28),cols=6;
 for(let i=-1;i<=n;i++){
  const t=i<0?-.14:i*W.end/n;
  for(let j=0;j<cols;j++){
   const flare=.98*Math.max(0,Math.min(1,(t-15)/1.3,(24-t)/1.3));
   const off=-W.half+(2*W.half+flare)*j/(cols-1),[x,z]=publicGateWalkPoint(q,t,off);
   pos.push(x,W.top,z);uv.push(x/2.4,z/2.4);
   if(i>=0&&j){const v=(i+1)*cols+j;idx.push(v-cols-1,v-1,v-cols,v-cols,v-1,v);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();
 const paving=new T.Mesh(g,mat('KL162 weathered footway','#a3a095'));
 paving.name='Gate 1 / KL162 footway and waiting apron';
 paving.userData.gradeSurface=true;paving.receiveShadow=true;scene.add(paving);

 // Only the narrow pale cover, mast and curb alignment are identifiable in
 // the aerial. Small seat/bin follow the mapped facility tags, not photo scale.
 const t=publicGateStop.station,[dx,dz]=q.dir(t),yaw=Math.atan2(-dz,dx),o=W.offset;
 const steel=mat('KL162 galvanised frame','#7b8282'),roof=mat('KL162 pale rain cover','#c4cbc9');
 const seat=mat('KL162 bench','#858780'),bin=mat('KL162 refuse bin','#55655c');
 const b=(along,y,off,w,h,d,m)=>{
  const [x,z]=q.at(t+along,o+off);
  const ob=box(x,y,z,w,h,d,m,yaw);
  ob.receiveShadow=true;return ob;
 };
 const solid=(along,off,w,d)=>{const [x,z]=q.at(t+along,o+off);block(x,z,w,d,yaw);};
 for(const u of [-1.18,1.18]){
  b(u,1.22,1.48,.095,2.29,.095,steel);solid(u,1.48,.12,.12);
 }
 const cover=b(0,2.40,1.18,2.86,.078,1.41,roof);cover.rotation.x=.04;
 b(0,2.32,1.48,2.58,.17,.10,steel);
 b(0,.68,1.46,1.84,.065,.37,seat);solid(0,1.46,1.84,.37);
 // Pin both legs to the seat's grade, then embed their feet in the sloped apron.
 const benchGrade=q.at(t,o+1.46);
 for(const u of [-.68,.68])b(u,.365,1.46,.066,.58,.28,steel).userData.gradeAnchor=benchGrade;
 b(1.83,.45,1.36,.35,.61,.34,bin);solid(1.83,1.36,.35,.34);
 b(-1.79,1.18,1.34,.067,2.05,.067,steel);solid(-1.79,1.34,.085,.085);
 b(-1.79,1.92,1.34,.68,.31,.042,steel);
 // Short fence segment behind the platform, not across either roadway.
 const fence=mat('KL162 pale galvanized fence','#929d9a');
 // The five posts are behind the flared paving, in soil. Keep their
 // tops at 1.28 and extend only the buried ends below the graded mesh.
 for(let j=0;j<=4;j++)b(-3.2+1.6*j,.605,2.10,.081,1.35,.081,fence);
 for(let j=0;j<4;j++){
  const u=-2.4+1.6*j;
  for(const y of [.27,1.16])b(u,y,2.10,1.58,.039,.037,fence);
  for(let k=-4;k<=4;k++)b(u+k*.156,.716,2.10,.016,.883,.018,fence);
  solid(u,2.10,1.60,.08);
 }
 const [sx,sz]=q.at(t-1.79,o+1.28);
 const marker=sign?.('KL162',sx,1.92,sz,.65,.274,{background:'#263e52',color:'#f3eee5',yaw});
 if(marker?.isObject3D){marker.name='Gate 1 / KL162 stop marker';a.present.add(marker);}
}
