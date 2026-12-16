/**
 * Portable two-place desks and molded classroom seats. All dimensions,
 * positions and furniture counts are illustrative; no room number is implied.
 * The Venue photographs inform colours and details, not the SC location.
 */
const sides=[-1,1],central=-.69,steel='#303134',rim='#9da4a2',ivory='#edece6';
const mustard='#e8a12f',orange='#e5842c',red='#b8343d',navy='#304c77',cream='#e4c3a0';
const rows=[
 [orange,mustard,orange,cream,mustard,red,navy,mustard],
 [cream,navy,mustard,orange,mustard,cream,mustard,orange],
 [mustard,red,cream,navy,'#afbcc7',cream,red,mustard],
 [cream,orange,mustard,orange,mustard,orange,cream,navy]
];

// An original, bent sheet with a rolled lip, narrower waist and flared back.
// No texture cards: from either side or along the window seat, the outline
// belongs to the geometry. The 32 chairs share *one* geometry and material.
function classroomShell(T,lite){
 const p=[],indices=[],ao=[];
 // x (faces +X), y, half width, curve across shell, soft crease.
 const sections=[
  [.194,.384,.153,.002,.69],[.218,.421,.192,.003,.88],
  [.193,.444,.208,.005,1],[.051,.433,.21,.018,.85],
  [-.125,.426,.201,.024,.70],[-.167,.446,.179,.022,.83],
  [-.180,.507,.172,.015,.72],[-.185,.587,.185,.023,.80],
  [-.202,.744,.219,.034,.93],[-.215,.818,.223,.035,.94],
  [-.216,.842,.201,.028,1],[-.216,.856,.167,.021,1]
 ];
 const n=lite?4:8;
 for(let i=0;i<sections.length;i++){
  const [x,y,w,k,f]=sections[i];
  for(let j=0;j<=n;j++){
   const t=2*j/n-1,q=Math.abs(t)**2;
   p.push(x+(i>4?k*q:0),y+(i>0&&i<6?k*q:0)-(i>8?.016*q:0),w*t);
   const shade=f*(.96+.04*q);ao.push(shade,shade,shade);
   if(i>0&&j>0){const h=i*(n+1)+j;indices.push(h-n-2,h-1,h,h-n-2,h,h-n-1);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(ao,3));g.setIndex(indices);
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// All intersecting legs/ribs stay in one 6 m footprint. Batch them together;
// an uncapped tube meets another member, shell or tile at both ends. A separate
// draw per leg, or a whole-campus instance cell, would both waste visibility.
function joinery(T,b,a,floor){
 const proto=new T.CylinderGeometry(.5,.5,1,a.lite?4:6,1,true);
 const pos=[],norm=[],inks=[],idx=[];
 const dir=new T.Vector3(),up=new T.Vector3(0,1,0),p=new T.Vector3(),c=new T.Color(),q=new T.Quaternion();
 function tube(x,y,z,X,Y,Z,d=.026,ink=steel){
  const offset=pos.length/3;
  const [u,w]=b.point(x,z),[v,k]=b.point(X,Z);
  dir.set(v-u,Y-y,k-w);const length=dir.length();
  q.setFromUnitVectors(up,dir.normalize());c.set(ink);
  for(let j=0;j<proto.attributes.position.count;j++){
   p.fromBufferAttribute(proto.attributes.position,j);
   p.set(p.x*d,p.y*length,p.z*d).applyQuaternion(q);
   pos.push(p.x+(u+v)/2,p.y+floor+(y+Y)/2,p.z+(w+k)/2);
   p.fromBufferAttribute(proto.attributes.normal,j).applyQuaternion(q);
   norm.push(p.x,p.y,p.z);inks.push(c.r,c.g,c.b);
  }
  for(const n of proto.index.array)idx.push(offset+n);
 }
 function flush(){
  proto.dispose();
  const g=new T.BufferGeometry();
  for(const [key,arr] of [['position',pos],['normal',norm],['color',inks]])
   g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();
  const frame=new T.Mesh(g,new T.MeshStandardMaterial({
   name:'Tutorial / frame',roughness:.62,metalness:.095,vertexColors:true
  }));
  frame.name='Campus / tutorial joinery';frame.receiveShadow=true;
  frame.userData.gradeAnchor=b.point(0,0);a.scene.add(frame);
 }
 return {tube,flush};
}
function desks(T,b,a,block,floor){
 const mat=new T.MeshStandardMaterial({name:'Tutorial / molded polypropylene',roughness:.58,metalness:0,
   side:T.DoubleSide,vertexColors:true});
 const set=new T.InstancedMesh(classroomShell(T,a.lite),mat,rows.length*8);
 const transform=new T.Matrix4(),colour=new T.Color();let number=0;
 const put=(x,y,z,w,h,d,ink)=>b.put(x,floor+y,z,w,h,d,ink);
 const {tube,flush}=joinery(T,b,a,floor);
 for(let i=0;i<rows.length;i++)for(const side of sides){
  const x=-12.30-i*1.225,u=x+.388;
  const center=central+side*1.919;
  block(x+.16,center,.963,2.328);
  for(const q of [-.577,.577]){
   const z=center+q;
   put(u,.722,z,.479,.069,1.135,'#4f4d55');
   put(u,.754,z,.478,.033,1.13,(i+(q>0?1:0))%3?'#afb3bc':'#bdc1c8');
   for(const f of sides){
    const k=z+f*.498;
    tube(u-.17,.694,k,u-.232,.042,k,.031);
    tube(u+.164,.695,k,u+.23,.042,k,.031);
    tube(u-.232,.036,k,u+.23,.036,k,.034);
   }
   if(!a.lite)tube(u+.169,.563,z-.513,u+.169,.563,z+.513,.03);
  }
  for(let j=0;j<4;j++){
   const tint=rows[i][(side>0?4:0)+j],z=center+(j-1.5)*.577;
   const seat=x+(((number*73+17)%11)-5)*.0069;
   const yaw=number%7===4?.082:number%5===0?-.039:0;
   const [xx,k]=b.point(seat,z);
   transform.makeRotationY(yaw);transform.setPosition(xx,floor,k);
   set.setMatrixAt(number,transform);set.setColorAt(number,colour.set(tint));
   const c=Math.cos(yaw),s=Math.sin(yaw);
   for(const sign of sides)for(const r of sides){
    const tx=.128*sign,tz=.139*r,bx=.217*sign,bz=.174*r;
    tube(seat+c*tx+s*tz,.424,z-s*tx+c*tz,seat+c*bx+s*bz,.014,z-s*bx+c*bz,.025);
   }
   if(!a.lite){
    for(let m=-2;m<=2;m++){
     const off=.044*m;
     tube(seat-.184+.022*(off/.18)**2+s*off,.46,z+c*off+s*.184,
          seat-.198+.022*(off/.18)**2+s*off,.589,z+c*off+s*.198,.011,tint);
    }
    tube(seat-.156,.405,z-.156,seat-.156,.405,z+.156,.026);
   }
   number++;
  }
 }
 flush();
 set.name='Campus / infill tutorial shells';set.receiveShadow=true;set.castShadow=!a.lite;
 set.computeBoundingBox();set.computeBoundingSphere();a.scene.add(set);
}
export function teachingFurniture(T,b,a,block,floor){
 desks(T,b,a,block,floor);
 const put=(x,y,z,w,h,d,ink,r=0,rx=0,rz=0)=>b.put(x,floor+y,z,w,h,d,ink,r,rx,rz);
 const disc=(x,y,z,w,h,d,ink)=>b.cylinder(x,floor+y,z,w,h,d,ink);
 const paper='#f2efe6',rack='#535658',screen='#d5d8d9';
 // Retractable screen stands off the whiteboard, not a second wall texture.
 put(-8.867,1.601,central,.075,1.32,4.763,rim);
 put(-8.908,1.603,central,.018,1.255,4.693,'#dedfdb');
 put(-8.974,.936,central,.174,.034,4.706,rack);
 for(const j of [0,1,2])put(-9.001,.968,central+1.48+j*.169,.024,.026,.135,[navy,steel,red][j]);
 put(-9.052,3.008,central,.139,.104,2.242,ivory);
 put(-9.053,1.943,central,.028,2.086,2.097,screen);
 for(const z of [-1.052,1.052])put(-9.059,1.934,central+z,.033,2.063,.022,steel);
 put(-9.059,.898,central,.057,.044,2.168,steel);
 for(const k of sides){
  put(-8.964,2.932,central+k*1.515,.254,.137,.224,steel);
  put(-9.095,2.937,central+k*1.515,.016,.072,.095,rack);
 }
 // Teacher desk, modest wood lectern, dark monitor with pedestal and keyboard.
 const dx=-9.866,dz=-3.477;
 block(dx,dz,.801,1.765);
 put(dx,.722,dz,.728,.070,1.697,rack);
 put(dx,.756,dz,.723,.031,1.689,'#c7c8bf');
 for(const z of [-.781,.781])put(dx,.347,dz+z,.678,.682,.048,rim);
 put(dx-.296,.434,dz,.047,.498,1.567,'#bebfb6');
 put(dx-.049,.924,dz,.486,.292,.796,'#ad7356');
 put(dx,1.093,dz,.55,.055,.833,'#95553c');
 put(dx,1.135,dz,.203,.027,.271,steel);
 put(dx,1.198,dz,.056,.181,.06,rack);
 put(dx,1.366,dz,.047,.301,.505,steel,0,0,.056);
 put(dx+.031,1.366,dz,.013,.274,.474,'#20252a',0,0,.056);
 put(dx+.129,.805,dz+.618,.184,.033,.358,steel);
 // Recessed grid, beams, fluorescent louvres, matte projector enclosure.
 for(let i=1;i<15;i++)put(-17.86+i*.6,3.183,central,.016,.018,8.02,rim);
 for(let i=1;i<14;i++)put(-13.317,3.183,-4.82+i*.6,8.90,.019,.014,rim);
 for(const x of [-11.291,-15.532])put(x,3.101,central,.236,.195,7.972,'#dcd8ce');
 for(const x of [-10.31,-13.31,-16.31])for(const z of [-3.33,central,1.96]){
  put(x,3.14,z,.561,.093,1.045,rim);
  put(x,3.086,z,.521,.021,1.017,paper);
  if(!a.lite)for(let j=-4;j<=4;j++)put(x,3.059,z+j*.103,.521,.037,.012,rim);
 }
 put(-12.79,2.904,central,.045,.563,.052,rack);
 put(-12.79,2.58,central,.319,.166,.439,'#737780');
 put(-12.622,2.579,central-.093,.038,.086,.101,'#2a2e34');
 if(!a.lite)for(let i=-2;i<=2;i++)put(-12.79,2.489,central+i*.072,.234,.022,.043,rack);
 for(const [x,z] of [[-11.291,-.69],[-15.532,-2.44],[-15.532,1.17]]){
  disc(x,2.844,z,.036,.357,.036,ivory);
  disc(x,2.657,z,.202,.142,.202,ivory);
  for(let j=0;j<3;j++){
   const r=j*Math.PI*2/3+.25;
   put(x+.35*Math.cos(r),2.684,z-.35*Math.sin(r),.591,.029,.116,'#dfddd3',r,.12);
  }
 }
 put(-13.282,2.841,-4.458,1.617,.243,.48,ivory);
 put(-13.282,2.777,-4.205,1.431,.087,.028,rack);
 if(!a.lite)for(let j=0;j<13;j++)put(-13.971+j*.111,2.777,-4.183,.016,.094,.019,rim);
}
