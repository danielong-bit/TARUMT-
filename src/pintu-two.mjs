import {frame} from './campus-packs/campus-road-geometry.mjs';
import {CITC_ORIGINAL,citcInset} from './citc-setback.mjs';

// Work in the existing portico frame. The canopy edge, drop-off lane and
// entrance remain at the V32 setback. The folded wall faces Jalan Malinja.
export function upperFront(a,w,grade){
 const [X,Z]=citcInset(...CITC_ORIGINAL),y=grade(X,Z),f=frame([X,Z]);
 const box=(x,h,z,width,height,depth,c,m=1)=>w.box(f,x,z,y+h,width,depth,height,c,m);
 const white=0xe6e5d9,rail=0xb5bdba;
 box(26.62,7.21,2.46,12.18,4.01,6.75,0xdadfdc);
 box(26.62,9.23,2.46,12.34,.18,6.94,white);
 box(26.62,9.366,2.46,12.23,.09,6.88,0x919999);
 box(25.33,6.84,5.86,9.27,2.62,.084,0x809da1,2);
 for(let i=0;i<9;i++){
  const x=20.76+i*1.02;
  box(x+.49,6.94,5.916,.965,2.31,.03,[0x92afb3,0x7a989e,0x90a8a8][i%3],2);
  box(x,6.85,5.96,.051,2.62,.074,rail);
 }
 for(const h of [5.56,6.02,8.14])box(25.33,h,5.96,9.32,.062,.1,white);
 for(let i=0;i<25;i++){
  const h=5.44+i*.152;
  box(31.35,h,5.86,2.74,.028,.057,rail);
  box(32.76,h,2.47,.09,.027,6.77,rail);
 }
 box(25.28,8.66,5.86,9.45,.952,.085,white);
 const name=a.sign?.('BANGUNAN TUN DR LING LIONG SIK',X+25.31,y+8.69,Z+5.912,9.32,.901,
  {color:'#144779',background:'#e6e5d9'});
 if(name){name.name='CITC / street elevation lettering';name.material.emissiveMap=name.material.map;name.material.emissive.setRGB(.19,.19,.19);}
 // Return on the cladding and a dark soffit reveal under the front lip.
 box(32.89,7.28,.41,.32,4.12,2.54,0xa7aaa5);
 box(33.05,5.96,-.86,.27,1.43,2.17,0xbd4b2c);
 box(27.27,5.19,6.49,18.36,.84,.09,0xf9f6ed);
 box(27.27,4.776,6.484,18.34,.058,.114,0x788084);
 box(27.27,5.605,6.49,18.42,.053,.148,rail);
 for(let k=0;k<=12;k++)box(18.2+1.5*k,5.19,6.54,.018,.78,.018,rail);
 for(const u of [-4.296,5.06,10.95]){
  const v=u===5.06?25.001:u===10.95?24.214:24.243;
  box(v+.236,2.23,-u,.025,4.1,.405,0xb74d2e);
  box(v,2.21,-u+.239,.398,4.12,.029,0x45474a);
 }
 // A dark square end stile just behind the edge, clear of the gate axis.
 const x=X+34.47,z=Z+5.98,h=y+4.91-grade(x,z);
 w.box(f,34.47,5.98,grade(x,z)+h*.5,.37,.36,h,0x34393d);
 a.block(x,z,.37,.36);
}

export function gateDetails(T,root,a,w,grade){
 const f=frame([-92.6,134.24]),base=(u,v)=>grade(...f(u,v));
 const box=(u,v,h,width,d,dy,c,mode=1)=>w.box(f,u,v,base(u,v)+h,width,d,dy,c,mode);
 const block=(u,v,width,d,yaw=0)=>a.block(...f(u,v),width,d,yaw);
 const sign=(u,v,h,width,dy,text,bg,ink,subtitle)=>{
  const [x,z]=f(u,v);a.sign?.(text,x,grade(x,z)+h,z,width,dy,{background:bg,color:ink,subtitle});
 };
 const navy=0x353f4c,silver=0xafb5b2,white=0xe3e4d8;
 // Two folded leaves. The right one meets the oblique roadside run at
 // (-92.04,128.32), the left one starts at the existing outer pier.
 function leaf(u,v,ang,len){
  const g=frame(f(u,v),ang),h=base(u,v);
  const b=(x,y,z,width,dy,d,c)=>w.box(g,x,z,h+y,width,d,dy,c,1);
  for(const y of [.22,.51,1.45,1.65])b(len*.5,y,0,len,.051,.058,silver);
  for(let i=0;i<=Math.ceil(len/.11);i++){
   const x=i*len/Math.ceil(len/.11);
   b(x,.954,0,.021,1.485,.026,silver);
  }
  for(const i of [0,len]){
   b(i,.906,0,.071,1.65,.073,0x707f80);
   b(i,.15,0,.112,.13,.114,navy);
   b(i,1.759,0,.081,.04,.079,white);
  }
  a.block(...g(len*.5,0),len,.115,ang);
 }
 leaf(-6.45,-.1,.245,2.26);
 const [u,v]=[-6.45+2.26*Math.cos(.245),-.1-2.26*Math.sin(.245)];
 leaf(u,v,1.29,1.54);
 leaf(.6,-5.88,-.8,1.98);
 box(.6,-5.88,.99,.298,.33,1.97,white);
 box(.6,-5.88,1.994,.342,.386,.079,0xcfd2cd);
 box(-6.52,0,.891,.276,.285,1.78,white);
 box(-6.52,0,1.806,.338,.346,.078,white);
 // Guard shelter. Keep the path below it open, with a service hatch on
 // the enclosed side and a high-contrast notice board facing the street.
 box(3.7,-5.7,2.79,3.33,2.08,.09,0x4a505b);
 for(const j of [-1,1]){
  box(3.7+1.57*j,-5.73,2.485,.075,1.97,.43,navy);
  box(3.7+1.57*j,-5.73,2.263,.089,2.03,.045,silver);
 }
 for(let i=-5;i<=5;i++)box(3.7+i*.278,-5.64,2.578,.037,1.8,.058,0x888f91);
 box(4.28,-5.792,1.38,1.57,.235,.075,navy);
 box(4.28,-5.794,.21,1.51,.17,.18,navy);
 for(const u of [3.66,4.28,4.9])box(u,-5.78,1.676,.044,.12,.57,white);
 for(let i=0;i<6;i++)box(4.28,-5.794,.63+i*.073,.83,.066,.038,0x778386);
 box(3.7,-4.56,2.465,3.315,.073,.376,navy);
 box(3.7,-4.51,2.273,3.36,.041,.039,white);
 box(3.01,-4.94,1.83,1.12,.067,.388,0x183752);
 box(2.404,-4.88,1.49,.049,.071,1.42,silver);
 box(1.76,-4.38,1.36,.787,.046,.921,navy);
 sign(1.76,-4.349,1.36,.738,.853,'PERHATIAN','#e9bf53','#302e2a','TAR UMT');
 sign(3.07,-4.893,1.35,.92,.30,'KESELAMATAN','#284457','#fff9ed','SECURITY');
 // A portable no-entry disc, stand and two-tone guard parasol, left of
 // the open walking passage. These marks were visible in May 2024.
 const su=-4.47,sv=.71;
 box(su,sv,.174,.427,.358,.062,0x2c3134);
 for(let i=0;i<6;i++)box(su,sv,.258+i*.132,.042,.045,.132,i%2?0xe8e8dd:0x323431);
 const disk=new T.Mesh(new T.CylinderGeometry(.243,.243,.047,28),new T.MeshStandardMaterial({color:0xce2822}));
 disk.position.set(-92.6+su,base(su,sv)+1.074,134.24+sv);disk.rotation.x=Math.PI/2;root.add(disk);
 box(su,sv+.027,1.074,.353,.009,.076,0xfff9ef);
 block(su,sv,.41,.32);
 const au=-5.48,av=.04,ay=base(au,av);
 box(au,av,1.11,.045,.043,2.039,navy);box(au,av,.178,.35,.35,.094,navy);block(au,av,.32,.32);
 function parasol(j,r,y){return [-92.6+au+Math.cos(j*Math.PI/6)*r,ay+y,134.24+av+Math.sin(j*Math.PI/6)*r];}
 for(let i=0;i<12;i++){
  const hue=[0x236cae,0x265991,0xead171,0xe9e5ca][Math.floor(i/3)];
  w.face([parasol(i,0,2.31),parasol(i,.49,2.218),parasol(i+1,.49,2.218)],hue,1);
  w.face([parasol(i,.49,2.218),parasol(i,.825,1.986),parasol(i+1,.825,1.986),parasol(i+1,.49,2.218)],hue,1);
 }
 // Tapered chips of road paint follow the grade across the brick apron.
 const stripe=(u,v,u2,v2,width,thickness=.16)=>{
  const n=Math.ceil(Math.hypot(u2-u,v2-v)/.25);
  const dx=(u2-u)/n,dz=(v2-v)/n,d=Math.hypot(dx,dz);
  const corner=(i,s)=>{const [x,z]=f(u+i*dx-s*dz/d*width*.5,v+i*dz+s*dx/d*width*.5);return [x,grade(x,z)+thickness,z]};
  for(let i=0;i<n;i++)w.face([corner(i,-1),corner(i,1),corner(i+1,1),corner(i+1,-1)],0xe2af37);
 };
 for(let i=0;i<5;i++)stripe(-4.1+.15*i,2.94-i*.811,-.72+.19*i,2.5-i*.8,.345);
 stripe(-.7,2.74,.22,-1.25,.081);stripe(.22,-1.25,0,-4.32,.081,.116);
 stripe(-3.5,-.525,-2.64,-4.28,.089,.115);
 const cone=(u,v)=>{
  const ring=(i,r,h)=>[-92.6+u+r*Math.cos(i*.785398),base(u,v)+h,134.24+v+r*Math.sin(i*.785398)];
  box(u,v,.143,.321,.324,.043,0x303034);
  for(let i=0;i<8;i++)for(const [lo,hi,c] of [[0,.25,0xcc582d],[.25,.332,0xe4deca],[.332,.442,0xde6839]]){
   const r=h=>.125-.22*h;
   w.face([ring(i,r(lo),.165+lo),ring(i,r(hi),.165+hi),ring(i+1,r(hi),.165+hi),ring(i+1,r(lo),.165+lo)],c,1);
  }
  block(u,v,.25,.25);
 };
 for(const pair of [[-6.14,2.42],[-7.64,3.3],[-9.18,4.24],[2.44,-3.1],[3.91,-3.81],[5.32,-4.93],[5.99,-6.72]])cone(...pair);
}
