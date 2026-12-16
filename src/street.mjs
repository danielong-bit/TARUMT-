import {installGateCourt} from './south-courts.mjs';
// Street side of Gate 1, matched to public ground and aerial photographs.
// Reference geometry only. All surfaces are walkable world geometry, never a photo plate.
export function buildStreet(T,a,gx,gz){
 const {scene,present,after,box,flat,mat,block}=a, P=Math.PI;
 const asphalt=mat('gate asphalt','#565954'), drain=mat('street drain','#383c38'), curb=mat('street curb concrete','#bfbfb4'), dark=mat('street kerb dark','#333733');
 const yellow=mat('street junction paint','#cda744'), white=mat('street lane paint','#c5c3b8'), tile=mat('street sidewalk','#a3a095'), copper=mat('terracotta roof','#a67a6a');
 const green=mat('street verge','#727c3d'), olive=mat('street hedge','#5a683c'), black=mat('street rail','#323837'), steel=mat('street galvanized metal','#919690');
 const o=(x,z)=>[gx+x,gz+z];
 const pave=(x,z,w,d,m,y=.096)=>flat(...o(x,z),w,d,m,y);
 const b=(x,y,z,w,h,d,m,angle=0)=>box(gx+x,y,gz+z,w,h,d,m,angle);
 const barrier=(x,z,w,d)=>block(...o(x,z),w,d);
 function line(x,z,xx,zz,w,m,y=.11){const d=Math.hypot(xx-x,zz-z);
  const q=b((x+xx)/2,y,(z+zz)/2,w,.008,d,m,Math.atan2(xx-x,zz-z));q.receiveShadow=true;return q;
 }
 function polygon(points,y,m){
  const geom=new T.BufferGeometry(), tris=T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]);
  geom.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[gx+x,y,gz+z]),3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x/42,z/42]),2));
  const ids=tris.flatMap(([x,y,z])=>[x,z,y]);geom.setIndex(ids);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,m);mesh.receiveShadow=true;scene.add(mesh);
 }
 // A transverse street, with the apron opening into it. Walk up to both lanes
 // from the road without crossing an invented raised footpath in the middle.
 a.scene.userData.campusMalinjaRecurve=true;
 polygon([[-92,20],[-13.9,16],[-13.9,14.75],[13.9,14.75],[13.9,15.75],[38,14.602],[38,31.174],[-92,36.8]],.076,asphalt);
 for(let i=-85;i<34.6;i+=7.8){
  if(i>-16&&i<16)continue;
  const f=x=>26-x*.045;
  line(i,f(i),i+3.4,f(i+3.4),.104,white,.084);
 }
 for(const [lo,hi] of [[-82,-14.03],[14.03,38]]){
  const edge=x=>16-x*.045;
  const far=x=>34-x*.045;
  for(const [f,s] of [[edge,-1],[far,1]]){
   const mid=(lo+hi)/2,d=hi-lo;
   b(mid,.10,f(mid)+s*1.32,d,.11,2.12,tile,.045);
   for(let i=0;i<Math.ceil(d/.61);i++){
    const x=lo+(i+.5)*d/Math.ceil(d/.61);
    b(x,.118,f(x)+s*.27,d/Math.ceil(d/.61),.154,.26,(i%2)?curb:dark,.045);
   }
  }
 }
 // Yellow junction box, laid onto the public road rather than Gate 1's salmon pavers.
 const l=-7.2,r=12.2,near=17.3,far=27.6;
 for(const [x,z,xx,zz] of [[l,near,r,near],[l,far,r,far],[l,near,l,far],[r,near,r,far]])line(x,z,xx,zz,.116,yellow,.084);
 for(const dir of [-1,1])for(let offset=-7;offset<17;offset+=4.9){
  const min=dir===1?Math.max(near,near+l-offset):Math.max(near,near+offset-r);
  const max=dir===1?Math.min(far,near+r-offset):Math.min(far,near+offset-l);
  if(max>min)line(offset+dir*(min-near),min,offset+dir*(max-near),max,.106,yellow,.085);
 }
 for(const s of [-1,1]){
  for(let j=0;j<17;j++){
   const z=4.75+j*.58,x=s*(12.32+Math.max(0,j-10)*.27);
   b(x,.124,z,.25,.19,.575,j%2?dark:curb,-s*.03);
   if(j%4===0){b(x-s*.38,.103,z,.32,.018,.44,drain);
    for(let k=-2;k<=2;k++)b(x-s*.38,.117,z+k*.07,.27,.01,.016,steel);
   }
  }
  // Manicured low hedges in the present; gap at each drive mouth is always open.
  b(s*15.62,.12,6.02,5.65,.19,9.52,green);
  barrier(s*15.65,5.6,4.0,8.6);
 }
 let seed=486431;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const leaf=new T.IcosahedronGeometry(1,1), shade=[0x37452c,0x465434,0x556440,0x626c3f,0x707a47];
 function clusters(n,group,settings){
  const q=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({color:0xffffff,roughness:.97}),n), dummy=new T.Object3D();
  for(let i=0;i<n;i++){
   const {x,z,y,sx,sy,sz,t}=settings();
   dummy.position.set(gx+x,y,gz+z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rand()*2,rand()*P,rand());dummy.updateMatrix();
   q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,new T.Color(shade[t??(shade.length*rand()|0)]));
  }q.castShadow=true;q.receiveShadow=true;q.computeBoundingSphere();group.add(q);
 }
 clusters(182,scene,()=>{const s=rand()<.5?-1:1;const z=1.5+rand()*8.35;return {x:s*(13.11+rand()*1.62),z,y:.42+rand()*.19,sx:.28+rand()*.32,sy:.26+rand()*.23,sz:.31+rand()*.28};});
 clusters(85,after,()=>({x:(rand()<.5?-1:1)*(13.15+rand()*1.44),z:2+rand()*10,y:.62+rand()*.46,sx:.3+rand()*.4,sy:.29+rand()*.5,sz:.33+rand()*.4,t:1}));
 // Same gate-side barrel vault, now a traversable basketball shelter.
 installGateCourt(T,a,gx,gz);
 // Low lots across the road, not a grass void. Rear elevations beyond here are interpretive.
 const plaster=mat('street plaster','#bbb3a3'), blue=mat('street shutter','#5b6967'), terracotta=mat('shop terracotta roof','#8e5146');
 for(let i=0;i<13;i++){
  const x=-41+i*6.05,z=41.1-x*.04,h=3.6+(i%3)*.43;
  b(x,h*.5,z,5.88,h,8.9,plaster);barrier(x,z,5.88,8.9);
  b(x,1.25,z-4.47,2.95,2.32,.075,blue);
  for(let j=0;j<9;j++)b(x,.29+j*.24,z-4.52,2.96,.026,.028,steel);
  b(x,h-.67,z-4.58,5.78,.26,.20,i%2?terracotta:steel);
  for(const side of [-1,1]){const roof=b(x,h+.51,z+side*2.38,6.02,.14,4.96,i%3===1?copper:terracotta);roof.rotation.x=side*.205;}
 }
 // Street lighting and one legible sign behind the gate, plus road fixtures.
 for(const [x,z,s] of [[-13.9,13.2,1],[20.8,13.1,-1],[-31.7,32.6,1],[25.7,31.0,-1]]){
  const pole=new T.Mesh(new T.CylinderGeometry(.045,.077,7.6,10),steel);pole.position.set(gx+x,3.86,gz+z);pole.castShadow=true;scene.add(pole);
  const arm=b(x+s*.49,7.43,z,1.07,.066,.065,steel);arm.rotation.z=s*.2;b(x+s*1.01,7.51,z,.36,.087,.22,black);
 }
 const stop=new T.Mesh(new T.CircleGeometry(.40,8,P/8),new T.MeshStandardMaterial({color:0x9b3c35,roughness:.92}));
 const [sx,sz]=o(-7.3,-5.6);stop.position.set(sx,1.83,sz);scene.add(stop);b(-7.3,.84,-5.63,.046,1.62,.049,steel);
 const label=a.sign('BERHENTI',sx,1.83,sz+.005,.67,.155,{background:'#9b3c35'});if(label)label.castShadow=false;
 for(const [x,z] of [[4.8,24],[-12.5,13.1],[17.1,19.6]]){const q=new T.Mesh(new T.CylinderGeometry(.29,.29,.011,18),drain);q.position.set(gx+x,.092,gz+z);q.receiveShadow=true;scene.add(q);}
 // Aftermath: worn paint and windblown material, but neither drive loses its collision route.
 for(let i=0;i<64;i++){
  const s=rand()<.5?-1:1,z=rand()*24,x=s*(9.85+rand()*4.01);
  const q=b(x,.12,z,.075+rand()*.15,.013,.05+rand()*.11,i%2?olive:dark,rand()*P);after.add(q);
 }
}
