import {frame} from './campus-packs/campus-road-geometry.mjs';
import {galvanisedRail} from './campus-materials.mjs';
import {GATE2_WEST_FENCE_JOIN} from './citc-road-frontage.mjs';

const left=[-99.12,134.24];
export const westLine=[[-112,140.65],[-107.25,137.95],[-102.1,134.88],GATE2_WEST_FENCE_JOIN,left];

// One instanced steel kit, including the return faces, for the two leaves
// and adjacent fixed panels. All lengths are in the local panel frame.
export function installPagar(T,root,a,w,grade,road,t){
 const bars=[],tips=[],piers=[],caps=[],tmp=new T.Object3D();
 function part(list,f,u,v,y,width,height,depth,yaw,roll=0){
  const [x,z]=f(u,v);
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,roll,'YXZ');
  tmp.scale.set(width,height,depth);tmp.updateMatrix();list.push(tmp.matrix.clone());
 }
 function pier(p,yaw,big){
  const f=frame(p,yaw),y=grade(...p),s=big?.32:.23,h=big?2.04:1.94;
  part(piers,f,0,0,y+(h-1.15)/2,s,h+1.15,s,yaw);
  part(caps,f,0,0,y+h+.047,s+.08,.094,s+.08,yaw);
  a.block(...p,s,s,yaw);
 }
 function panel(A,B,cutA,cutB,leaf=false){
  const yaw=Math.atan2(A[1]-B[1],B[0]-A[0]),g=frame(A,yaw);
  const l=Math.hypot(B[0]-A[0],B[1]-A[1])-cutA-cutB;
  const f=frame(g(cutA+l/2,0),yaw);
  const y=Math.max(grade(...A),grade(...B)),bottom=y+(leaf?.29:.45),top=y+1.74;
  const bar=(u,v,h,width,height,depth,roll)=>part(bars,f,u,v,h,width,height,depth,yaw,roll);
  if(!leaf)w.box(f,0,0,bottom-.74,l,.156,1.48,0xf4f2e7);
  const width=leaf?.061:.039;
  for(const k of [-1,1])bar(k*(l-width)/2,0,(top+bottom)/2,width,top-bottom,.056);
  for(const h of [bottom+.033,top-.046])bar(0,0,h,l-2*width,.066,.056);
  const n=Math.ceil((l-2*width)/.123);
  for(let j=1;j<n;j++){
   const x=(l-2*width)*(j/n-.5);
   bar(x,0,(bottom+top)/2-.0065,.023,top-bottom-.145,.024);
   bar(x,0,top-.006,.023,.014,.024);
   part(tips,f,x,0,top+.061,.082,.12,.06,yaw);
  }
  if(l>.89){
   // Recessed, framed shield with a raised band, open book and key.
   // Back of the crest clears the front of the pickets by over 2 cm.
   const h=y+1.11;
   for(const k of [-1,1]){
    bar(.306*k,.049,h,.032,.842,.042);
    bar(0,.049,h+.406*k,.58,.032,.042);
   }
   const stroke=(x,y,X,Y,weight=.025,depth=.09)=>{
    bar((x+X)/2,depth,h+(y+Y)/2,Math.hypot(X-x,Y-y),weight,.024,Math.atan2(Y-y,X-x));
   };
   for(const k of [-1,1]){
    stroke(0,.215,.214*k,.215);
    stroke(.214*k,.215,.192*k,-.087);
    stroke(.192*k,-.087,.133*k,-.18);
    stroke(.133*k,-.18,0,-.265);
    stroke(0,.047,.139*k,.08);stroke(.139*k,.08,.139*k,-.012);
    stroke(.139*k,-.012,0,-.054);
   }
   stroke(-.19,.147,.19,.147);
   stroke(0,.137,0,-.175,.021,.116);stroke(0,-.129,.057,-.129,.019,.116);
   w.box(f,0,.148,h+.296,.488,.032,.102,0x566169,2);
   for(const k of [-1,1])bar(k*.19,.08,h+.296,.024,.102,.104);
   if(a.sign&&leaf){
    const [x,z]=f(0,.19);
    a.sign('TAR UMT',x,h+.296,z,.45,.088,{yaw,color:'#f5f5eb',background:'#566169'});
   }else for(let j=-3;j<=3;j++)bar(.06*j,.192,h+.296,.035,.051,.018);
  }
  a.block(...f(0,0),l,.16,yaw);
  if(l>.89)a.block(...f(0,.137),.65,.122,yaw);
 }
 function run(points,existingFirst=false){
  for(let i=1;i<points.length;i++){
   const A=points[i-1],B=points[i],yaw=Math.atan2(A[1]-B[1],B[0]-A[0]);
   const bigA=!existingFirst&&i===1,bigB=existingFirst&&i===points.length-1;
   if(bigA)pier(A,yaw,true);
   pier(B,yaw,bigB);
   panel(A,B,bigA?.19:existingFirst&&i===1?.185:.17,bigB?.19:.17);
  }
 }
 const west=[westLine[0]];
 for(let i=1;i<westLine.length;i++){
  const [x,z]=west.at(-1),[X,Z]=westLine[i];
  if(Math.hypot(x-X,z-Z)>3.4)west.push([(x+X)/2,(z+Z)/2]);
  west.push([X,Z]);
 }
 run(west,true);
 const east=[7.8,9.35,10.9,12.45,14,15.55,t].map(d=>road.at(t-d,-6.30));
 // The booth forms part of the boundary. End both fence runs at its
 // corners so the campus-facing windows and stair stay unobstructed.
 run([east[0],[-90.72,128.13]]);
 run([[-87.76,125.53],...east.slice(4)]);
 // Leave a clear driveway. The folded joints have distinct end stiles.
 const elbow=[-96.95,133.76];
 panel(left,elbow,.202,.075,true);
 panel(elbow,[-96.52,131.99],.075,0,true);
 panel(east[0],[-90.7,129.77],.2,.01,true);
 const steel=galvanisedRail(T),white=new T.MeshStandardMaterial({color:0xf8f7ef,roughness:.86});
 const box=new T.BoxGeometry();
 for(const [label,parts,geo,mat] of [['rails',bars,box,steel],['spearheads',tips,new T.ConeGeometry(.5,1,4),steel],['piers',piers,box,white],['caps',caps,box,white]]){
  const mesh=new T.InstancedMesh(geo,mat,parts.length);
  parts.forEach((m,i)=>mesh.setMatrixAt(i,m));
  mesh.name='Pintu 2 / '+label;mesh.castShadow=!a.lite;mesh.receiveShadow=true;
  mesh.computeBoundingSphere();root.add(mesh);
 }
}
