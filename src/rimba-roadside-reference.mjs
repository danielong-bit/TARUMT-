// Photo-guided fit of the Block C–Yum Yum service road (user Street View 2019).
// Keep road centreline, teaching rooms and walkSupports unchanged. Dimensions below
// are game-scale estimates tied to the existing road and unoccupied apron.
import {roadWriter} from './campus-packs/campus-road-geometry.mjs';
import {groundedCompact} from './campus-packs/parked-compact-pose.mjs';
import {vehiclePavement} from './vehicle-pavement.mjs';
export const RIMBA_ROADSIDE=Object.freeze({
 roadX:-70.9104,roadWest:-73.6204,parking:{west:-88.0,east:-73.56,north:12.30,south:18.10},
 cars:[{x:-77.8,z:15.05,yaw:Math.PI/2,variant:2,tone:4},{x:-81.45,z:15.0,yaw:0,variant:0,tone:3},{x:-83.95,z:15.0,yaw:0,variant:1,tone:7},{x:-86.36,z:15.0,yaw:0,variant:0,tone:1}],
 drain:{x:-75.10,north:18.25,south:24.15,width:.38}
});
export function isRimbaParkingMouth(id,x,z){return id==='student-parking'&&x<RIMBA_ROADSIDE.roadX&&z>12.25&&z<18.18;}
export function installRimbaRoadsideReference(T,a,grade){
 const root=new T.Group();root.name='Block C · photo-matched roadside apron';a.scene.add(root);
 const r=RIMBA_ROADSIDE,w=roadWriter(T,{scene:root,after:a.after,lite:a.lite},{cell:64}),id=(x,z)=>[x,z],concrete=0xaaa79a;
 const box=(x,y,z,dx,h,dz,c,mode=1)=>w.box(id,x,z,y,dx,dz,h,c,mode),point=(x,z,h=0)=>[x,grade(x,z)+h,z];
 // Paved parking pocket on the existing empty south apron, not on the traffic lane
 // or on the known C005 classroom. Height follows the already fitted terrain.
 const p=r.parking,top=.066;
 for(let x=p.west;x<p.east-.001;x+=.45)for(let z=p.north;z<p.south-.001;z+=.45){
  const X=Math.min(p.east,x+.45),Z=Math.min(p.south,z+.45);const cap=[point(x,z,top),point(x,Z,top),point(X,Z,top),point(X,z,top)];w.face(cap,0x68665d,0);a.pavement?.authoredFace(cap,top);
 }
 function paint(x,z,X,Z,width=.07,color=0xe2daca){
  const L=Math.hypot(X-x,Z-z),dx=(Z-z)/L*width/2,dz=-(X-x)/L*width/2;
  w.face([point(x+dx,z+dz,.089),point(X+dx,Z+dz,.089),point(X-dx,Z-dz,.089),point(x-dx,z-dz,.089)],color,0);
 }
 for(const x of [-87.55,-84.99,-82.45,-80.20])paint(x,12.65,x,17.45);
 paint(-87.55,17.45,-80.20,17.45);paint(-80.12,13.85,-75.40,13.85);paint(-80.12,16.25,-75.4,16.25);
 // Parked cars are authored at the grade of their wheel area. Existing compact
 // vehicle meshes and collision sizes are reused instead of bespoke copies.
 // The apron above is rendered as two triangles per grid square. Interpolate
 // the same triangle, not a separate continuous terrain (nor the centre height).
 const paved=vehiclePavement(T,a.scene,p);
 function surface(x,z){
  const X=p.west+Math.floor((x-p.west)/.45)*.45,Z=p.north+Math.floor((z-p.north)/.45)*.45;
  const X1=Math.min(p.east,X+.45),Z1=Math.min(p.south,Z+.45),u=(x-X)/(X1-X),v=(z-Z)/(Z1-Z);
  const A=grade(X,Z),C=grade(X1,Z1),Y=(u<=v?A*(1-v)+grade(X,Z1)*(v-u)+C*u:A*(1-u)+C*v+grade(X1,Z)*(u-v))+top;
  return Math.max(Y,paved(x,z,grade(x,z))??-Infinity);
 }
 for(const c of r.cars)groundedCompact(w,a,c.x,c.z,c.yaw,c.variant,c.tone,surface);
 // The 2026 reverse photograph confirms both roof levels are one crossing.
 // There are NO standalone shade roofs in this roadside/parking module.
 // Photo shows a small exposed concrete drain at the edge of the grass bank.
 // Use shallow surface channel, not a fabricated deep excavation or blocked footpath.
 const d=r.drain,half=d.width/2;
 for(let z=d.north;z<d.south-.001;z+=.38){
  const Z=Math.min(d.south,z+.38);
  w.face([point(d.x-half,z,.018),point(d.x-half,Z,.018),point(d.x+half,Z,.018),point(d.x+half,z,.018)],0x363831,1);
  for(const s of [-1,1]){
   const x=d.x+s*(half+.036);w.face([point(x-.038,z,.09),point(x-.038,Z,.09),point(x+.038,Z,.09),point(x+.038,z,.09)],concrete,1);
   w.face([point(x-s*.029,z,.09),point(x-s*.029,Z,.09),point(x-s*.029,Z,.018),point(x-s*.029,z,.018)],0x8f8c82,1);
  }
 }
 // Short end grate/headwall. No collision across the pavement or walking lane.
 for(let i=0;i<7;i++){const x=d.x-half+(i+.5)*d.width/7;box(x,grade(x,d.north+.15)+.064,d.north+.15,.017,.024,.30,0x555952);}
 // Right-hand photo canopy's near grass verge includes one tall roadside palm.
 // Reuse the scene's muted tropical palette with grounded trunk and low-cost fronds.
 const px=-65.18,pz=16.6,gy=grade(px,pz),trunkH=4.55;
 for(let i=0;i<12;i++){const z=pz+.075*i/12,x=px+.23*i/12,y=gy+trunkH*(i+.5)/12;box(x,y,z,.19-.055*i/12,trunkH/12+.007,.19-.055*i/12,i%2?0x77715b:0x8a7e65);}
 a.block?.(px,pz,.27,.27);
 const v=[px+.23,gy+trunkH,pz+.075];
 for(let i=0;i<10;i++){
  const an=i*Math.PI*2/10,dx=Math.cos(an),dz=Math.sin(an),len=2.05+(i%3)*.24;
  for(let j=0;j<7;j++){
   const t=j/7,T2=(j+1)/7,at=u=>[v[0]+dx*u*len,v[1]+Math.sin(u*Math.PI)*.42-u*u*.52,v[2]+dz*u*len],A=at(t),B=at(T2),width=.31*Math.sin(Math.PI*(t+.045));
   for(const side of [-1,1])w.face([A,B,[A[0]-dz*width*side+dx*.16,A[1]-.13,A[2]+dx*width*side+dz*.16]],i%2?0x49623a:0x60733d,1);
  }
 }
 return {...w.finish(),root,parkingCars:r.cars.length};
}
