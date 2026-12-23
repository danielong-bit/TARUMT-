// The official map establishes these entry corridors, not the booth dimensions.
// All gate hardware is common to both eras. The approach stays at its existing grade.
import { campusProfile } from '../campus-height.mjs';
import { frame } from './campus-road-geometry.mjs';

export const SECONDARY_GATES = [
 {n:4,route:'library-to-east',s:531,name:'CECE',piers:[-5.65,5.47],v:-1.28,booth:[7.56,-3.3,2.55,2.42],tone:0x324854,cap:0xb59c8a},
 {n:5,route:'qr-north',s:322,name:'HOSTEL',piers:[-2.60,2.65],v:-.40,booth:[5.57,2.5,2.54,2.63],tone:0x3e4c59,cap:0x9a6556},
 {n:6,route:'gate6-dropoff',s:49.8,name:'TAR UMT',piers:[-4.14,3.27],v:1,booth:[-5.79,-.86,2.18,2.62],tone:0x404d4a,cap:0x737b73}
];
export function frontageFrame(g,routes) {
 const q=routes.byId.get(g.route),p=q.at(g.s),d=q.dir(g.s),yaw=Math.atan2(d[0],d[1]);
 return {p,yaw,f:frame(p,yaw)};
}
const verges={
 4:{ap:[4.1,9.7,-5.2,.2],fence:[[-5.8,-2.02,-8.75,-2.35],[5.7,-1.64,15,-1.64],[14,-1.64,14,-7]],plant:[[10.2,-3.25],[11.8,-3.88],[13.25,-4.25],[12.9,-8.4,1],[10.6,-9.7,1],[10.2,-5.5],[11.6,-5.95],[12.9,-6.1]]},
 5:{ap:[1.1,7.44,-1.55,4.5],fence:[[2.8,-.52,9.6,-.52],[9.6,-.52,9.6,10],[-2.74,-.7,-2.74,-5.45]],plant:[[8.15,2.7],[8.27,4.15],[8.46,5.46],[7.32,8.35,1],[11.7,-2.85,1],[-4.1,-.7],[-4.2,-2.3],[-4.3,-3.85],[-4.7,7],[-6.4,7.8],[-5.5,9.6,1],[9.5,-2.6]]},
 6:{ap:[-7.15,-2.5,-2.48,2.9],fence:[[-4.35,1.82,-8.8,4.88],[-8.8,4.88,-8.8,9.25],[3.3,2.1,3.3,6.1]],plant:[[-7.43,3.38],[-7.96,4.26],[-8.15,6.2],[-9.5,7.5,1],[-6.48,9.55,1],[4.5,2.9],[4.6,4.3],[4.8,5.8],[-6.7,-3.4],[-6.8,-4.8]]}
};
// The CECE booth sits beyond the right pier. A smaller overlapping lobe
// covers the offset booth without shifting either portal foundation.
function ceceRoof(T, part, g, mid, top, span, floor) {
 const oval = new T.CylinderGeometry(.5, .5, 1, 64);
 const white = 0xf4f6f8, edge = 0xcbd5e1, [u,v] = g.booth;
 function shell(x,z,w,d,y) {
  part(x,y-.165,z,w,.23,d,white,oval);
  part(x,y-.052,z,w+.08,.076,d+.08,edge,oval);
  part(x,y-.016,z,w-.16,.032,d-.14,white,oval);
 }
 shell(mid,g.v,13.5,5.2,top);
 shell(u-.34,v+.18,5.1,4.42,top-.16);
 part(mid,top-.345,g.v,span+.24,.15,.46,white);
 for(const side of [-1,1]) {
  part(mid,top-.29,g.v+side*1.64,6.75,.038,.095,edge);
  const postTop = top-.40, postBottom = floor+2.28;
  part(u+side*.94,(postBottom+postTop)/2,v,.15,postTop-postBottom,.15,edge);
 }
 return oval;
}

// Independent paint geometry, outside the verge batch. Subdivide each strip
// to follow the changing road grade on the straight just past the bend.
function ceceJunction(T,scene,f) {
 const positions=[], indices=[], half=2.8;
 function stripe(x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),n=Math.ceil(len/.4);
  for(let i=0;i<=n;i++){
   const start=positions.length/3;
   for(const side of [-.054,.054]){
    const [x,z]=f(x0+dx*i/n-side*dz/len,z0+dz*i/n+side*dx/len);
    positions.push(x,campusProfile(x,z)+.089,z);
   }
   if(i)indices.push(start-2,start-1,start,start,start-1,start+1);
  }
 }
 for(const s of [-1,1]){
  stripe(-half,s*half,half,s*half);
  stripe(s*half,-half,s*half,half);
  for(let i=-3;i<=3;i++){
   const offset=i*half/2, left=Math.max(-half,-half-offset),right=Math.min(half,half-offset);
   stripe(left,s*(left+offset),right,s*(right+offset));
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geom.setIndex(indices);
 geom.computeVertexNormals();
 const paint=new T.Mesh(geom,new T.MeshStandardMaterial({color:0xeab308,roughness:.91,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 paint.name='Pintu 4 / yellow box junction';
 paint.userData.leaveUnchanged=true;
 paint.receiveShadow=true;
 scene.add(paint);
}
export function buildSecondaryGateFrontages(T,a,routes) {
 const cube=new T.BoxGeometry(1,1,1), round=new T.CylinderGeometry(.5,.5,1,8), leaf=new T.IcosahedronGeometry(.56,1);
 for(const g of SECONDARY_GATES){
  const {f,yaw}=frontageFrame(g,routes),grade=(u,v)=>campusProfile(...f(u,v)), batch=new Map(),cfg=verges[g.n], found=[];
  function part(u,y,v,w,h,d,color,shape=cube,dyaw=0,pitch=0){
   const [x,z]=f(u,v),o=new T.Object3D();o.position.set(x,y,z);o.rotation.order='YXZ';o.rotation.set(pitch,yaw+dyaw,0);o.scale.set(w,h,d);o.updateMatrix();if(!batch.has(shape))batch.set(shape,[]);batch.get(shape).push([o.matrix,color]);
  }
  const block=(u,v,w,d,angle=0)=>{const [x,z]=f(u,v);a.block?.(x,z,w,d,yaw+angle);};
  function footing(u,v,w,d,top,color,id){
   const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sz])=>grade(u+sx*w/2,v+sz*d/2)),lo=Math.min(...cs)-.22,hi=Math.max(...cs)+top;
   part(u,(hi+lo)/2,v,w,hi-lo,d,color);found.push({id,lo,hi,cornerY:cs});return hi;
  }
  const cece=g.n===4;
  const tone=g.tone,cream=0xd5cdb7,dark=0x434841,rail=0x555e59, lhs=g.piers[0],rhs=g.piers[1],mid=(lhs+rhs)/2,span=rhs-lhs,
   portalTop=cece?grade(0,g.v)+4.85:Math.max(...g.piers.map(u=>grade(u,g.v)))+(g.n===5?3.18:4.72);
  for(const u of g.piers){
   const base=footing(u,g.v,.64,.74,.29,0x807f73,'portal');
   const head=cece?portalTop-.32:portalTop;
   part(u,(base+head)/2,g.v,.51,head-base,.60,cream);part(u,base+.22,g.v,.53,.29,.62,tone);
   part(u,head-.20,g.v,.57,.27,.67,cece?0xcbd5e1:g.cap);block(u,g.v,.64,.74);
  }
  if(!cece){
   part(mid,portalTop+.05,g.v,span+.77,.28,.78,tone);
   part(mid,portalTop+.306,g.v,span+1.04,.10,1.03,g.cap);
  }
  for(const side of [-1,1]){
   const cy=portalTop+(cece?-.24:.15),offset=cece?2.68:.56,w=Math.min(3.85,span-.46);
   part(mid,cy,g.v+side*offset,w,.69,.16,tone);
   const [x,z]=f(mid,g.v+side*(cece?2.77:.65)),m=a.sign?.('PINTU '+g.n,x,cy,z,w-.10,.65,{background:'#30444b',color:'#f0ebd9',aspect:(w-.10)/.65,subtitle:g.n===6?'TAR UMT':'TAR UMT · '+g.name,yaw:yaw+(side<0?Math.PI:0)});
   if(m?.userData){m.name='Pintu '+g.n+' / enamel lettering';m.userData.leaveUnchanged=true;m.receiveShadow=false;}
  }
  const [bu,bv,bw,bd]=g.booth, floor=footing(bu,bv,bw+.22,bd+.22,.135,0x858376,'booth');
  const oval=cece?ceceRoof(T,part,g,mid,portalTop,span,floor):null;
  if(cece)ceceJunction(T,a.scene,f);
  part(bu,floor+.48,bv,bw,.96,bd,cream);part(bu,floor+1.00,bv,bw+.13,.100,bd+.13,0x796e5f);
  part(bu,floor+1.55,bv,bw-.08,1.10,bd-.08,0x486263);
  for(const i of [-1,0,1])for(const s of [-1,1]){part(bu+i*(bw/2-.04),floor+1.54,bv+s*(bd/2-.022),.070,1.11,.073,tone);if(i===0)part(bu+s*(bw/2-.022),floor+1.54,bv,.073,1.11,.073,tone);}
  part(bu,floor+2.14,bv,bw+.18,.16,bd+.18,cream);
  part(bu,floor+2.37,bv,bw+.66,.17,bd+.76,cece?0xcbd5e1:g.cap,cube,0,.067);
  part(bu,floor+.90,bv+bd/2+.065,bw*.67,.087,.15,0x827d72);block(bu,bv,bw+.14,bd+.14);
  const pu=g.n===4?rhs-.35:g.n===5?rhs+.04:lhs+.47,pv=g.v+.65,bar=footing(pu,pv,.39,.39,.09,0x88877d,'actuator');
  part(pu,bar+.41,pv,.28,.82,.28,0xc7a355);for(let j=0;j<9;j++)part(pu,bar+.84+.27*j,pv,.12,.271,.12,j%2?0xce5849:0xe0dccc);
  block(pu,pv,.39,.39);
  for(const [x0,z0,x1,z1] of cfg.fence){
   const du=x1-x0,dv=z1-z0,ang=Math.atan2(du,dv),N=Math.ceil(Math.hypot(du,dv)/1.9),len=Math.hypot(du,dv)/N;
   for(let j=0;j<N;j++){
    const ok=[0,.25,.5,.75,1].every(t=>!routes.near(f(x0+du*(j+t)/N,z0+dv*(j+t)/N),.52));if(!ok)continue;
    for(const t of [0,1]){const u=x0+du*(j+t)/N,v=z0+dv*(j+t)/N;part(u,grade(u,v)+.58,v,.080,1.31,.080,tone);}
    for(let k=1;k<=7;k++){const u=x0+du*(j+k/8)/N,v=z0+dv*(j+k/8)/N;part(u,grade(u,v)+.56,v,.029,1.10,.029,rail);}
    const u=x0+du*(j+.5)/N,v=z0+dv*(j+.5)/N,h=grade(u,v),s=(grade(x0+du*(j+1)/N,z0+dv*(j+1)/N)-grade(x0+du*j/N,z0+dv*j/N))/len;
    for(const h0 of [.25,.90])part(u,h+h0,v,.055,.053,len,rail,cube,ang,-Math.atan(s));
    block(u,v,.095,len,ang);
   }
  }
  for(const [u,v,tree] of cfg.plant){if(routes.near(f(u,v),tree?1.48:.95))continue;
   const h=grade(u,v);if(tree){part(u,h+1.3,v,.21,2.85,.21,0x645342,round);block(u,v,.21,.21);
    for(const [a,b,c,k,t] of [[0,3.55,0,2.95,0x536c47],[.65,3.15,.1,2.25,0x62784e],[-.55,3.25,.35,2.3,0x4b6846],[0,3.03,-.58,2.25,0x5b744c]])part(u+a,h+b,v+c,k,k*.80,k,t,leaf);
   }else{part(u,h+.33,v,1.32,.94,1.03,0x62754f,leaf);block(u,v,.9,.65);}
  }
  const [u0,u1,v0,v1]=cfg.ap,nx=Math.ceil((u1-u0)/.42),nz=Math.ceil((v1-v0)/.42),pos=[],col=[],idx=[];
  const stone=new T.Color(g.n===5?0xaaa395:0x787a73);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const corners=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>f(u0+(u1-u0)*a/nx,v0+(v1-v0)*b/nz));if(corners.some(q=>routes.near(q,.015)))continue;
   const b=pos.length/3;for(const [x,z] of corners){pos.push(x,campusProfile(x,z)+.013,z);col.push(stone.r,stone.g,stone.b);}idx.push(b,b+1,b+2,b,b+2,b+3);
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(col,3));geom.setIndex(idx);geom.computeVertexNormals();
  const ap=new T.Mesh(geom,new T.MeshStandardMaterial({name:g.n===5?'Gate forecourt / grade-matched paving':'Gate forecourt / grade-matched asphalt',vertexColors:true,roughness:.96}));
  ap.name='Pintu '+g.n+' / graded verge apron '+(g.n===5?'paving':'asphalt');ap.userData.leaveUnchanged=true;ap.receiveShadow=true;a.scene.add(ap);
  for(const [shape,items] of batch){const m=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:shape===leaf?.94:.81}),items.length);
   for(let i=0;i<items.length;i++){m.setMatrixAt(i,items[i][0]);m.setColorAt(i,new T.Color(items[i][1]));}
   m.name='Pintu '+g.n+' / '+(shape===cube?'metal':shape===round?'round':shape===oval?'oval canopy':'leaf');m.userData.leaveUnchanged=true;if(shape===cube)m.userData.frontageFoundations=found;
   m.castShadow=true;m.receiveShadow=shape===leaf;m.computeBoundingSphere();a.scene.add(m);
  }
 }
}
