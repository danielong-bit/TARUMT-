import { roadWriter } from './campus-packs/campus-road-geometry.mjs';
import { compact, CAR_SPECS } from './campus-packs/campus-road-cars.mjs';

export const GATE2_WEST_FENCE_JOIN=Object.freeze([-102.1+3.92*(134.88-134.24)/3.45,134.24]);

// Present-day roadside furnishings are representative, not a recreation
// of the identifiable cars or temporary construction in the panorama.
// Oriented plan overlap, including a visible clearance beyond the body.
export function streetBoundsIntersect(A,B,padding=.16){
 if(![A.x,A.z,A.w,A.d,B.x,B.z,B.w,B.d].every(Number.isFinite))return false;
 const axes=q=>{const a=q.yaw??0,c=Math.cos(a),s=Math.sin(a);return [[c,-s],[s,c]];};
 const a=axes(A),b=axes(B),dot=([x,z],[u,v])=>x*u+z*v,delta=[B.x-A.x,B.z-A.z];
 const extent=(q,l,k)=>Math.abs(dot(l[0],k))*q.w*.5+Math.abs(dot(l[1],k))*q.d*.5;
 return [...a,...b].every(k=>Math.abs(dot(delta,k))<extent(A,a,k)+extent(B,b,k)+padding);
}
export function addCITCStreetEdges(T, root, road, t0, grade, lite, api){
 const asphaltLift=.086;
 const segment=(t0,t1,u,v,lift,colour)=>{
  const t=road.at(t0,u),s=road.at(t0,v),q=road.at(t1,v),r=road.at(t1,u);
  kerbs.face([t,s,q,r].map(([x,z])=>[x,grade(x,z)+lift,z]),colour);
 };
 const kerbs=roadWriter(T,{scene:root,lite},{cell:64});
 // Skip the actual Gate 2 throat on the left; keep vehicles in the
 // signed shoulder and the two-lane center unobstructed.
 const bounds=[[1,4.7,15.4],[-1,8.25,16.4]];
 for(const [side,lo,hi] of bounds){
  for(let d=lo;d<hi;d+=.42){
   const a=t0-d,b=t0-Math.min(d+.42,hi);
   const inner=side*5.54,outer=side*5.70,walk=side*7.17;
   segment(a,b,inner,outer,.153,0x77756c);
   segment(a,b,outer,walk,.147,0x99968a);
   const A=road.at(a,inner),B=road.at(b,inner);
   kerbs.face([[...A],[...B]].flatMap(([x,z],i)=>i?[[x,grade(x,z)+.153,z],[x,grade(x,z)+asphaltLift,z]]:[[x,grade(x,z)+asphaltLift,z],[x,grade(x,z)+.153,z]]),0x77756c);
   if((Math.floor((d-lo)/.55)%5)<3)segment(a,b,side*3.53,side*3.62,.112,0xc3a24c);
  }
 }
 kerbs.finish();
 const cars=[[6.8,4.08,1,3],[12.35,4.08,0,6],[15.35,-4.06,0,3]];
 const obstacles=api.streetObstacles??[],placed=[];
 const clear=shape=>![...obstacles,...placed].some(v=>{
  const y=grade(shape.x,shape.z);
  return (v.minY===undefined||v.minY<y+1.8)&&(v.maxY===undefined||v.maxY>y+.08)&&streetBoundsIntersect(shape,v);
 });
 for(const [d,u,variant,colour] of cars){
  const t=t0-d,[x,z]=road.at(t,u),[dx,dz]=road.dir(t),yaw=Math.atan2(dx,dz)+(u<0?Math.PI:0);
  const [width,L]=CAR_SPECS[variant],size={x,z,yaw,w:2.12*width,d:2.05*L};
  if(!clear(size))continue;
  const g=new T.Group(),w=roadWriter(T,{scene:g,after:g,lite});
  compact(w,{},0,0,0,variant,colour);w.finish();
  const a=Math.sin(yaw),b=Math.cos(yaw);
  const front=grade(x+a*L*.66,z+b*L*.66),rear=grade(x-a*L*.66,z-b*L*.66);
  g.name='Jalan Malinja / curbside parked car';g.position.set(x,(front+rear)*.5+.003,z);
  g.rotation.set(-Math.atan2(front-rear,1.32*L),yaw,0,'YXZ');root.add(g);
  placed.push(size);api.block?.(x,z,size.w,size.d,yaw);
 }
 // Remove verge trees next to the booth opening, where they overlapped
 // existing CITC landscaping and canopy. Keep the trunks behind the kerb.
 const trees=[[-1,15.8],[1,9.1],[1,15.5]];
 const bark=new T.MeshStandardMaterial({color:'#58513e',roughness:.96});
 const trunk=new T.CylinderGeometry(.14,.27,1,8),branches=new T.CylinderGeometry(.045,.13,1,7),leafGeo=new T.IcosahedronGeometry(1,lite?0:1);
 const instances=new Map();
 const stage=m=>{m.updateMatrix();const key=m.geometry.uuid+m.material.uuid,list=instances.get(key)??{geometry:m.geometry,material:m.material,rows:[]};list.rows.push(m.matrix.clone());instances.set(key,list);};
 const canopy=['#425431','#536a3c','#657646'].map(c=>new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));
 function trunkSpan(A,B,g){
  const m=new T.Mesh(g,bark),d=B.clone().sub(A);
  m.position.copy(A).lerp(B,.5);m.scale.y=d.length();m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());stage(m);
 }
 for(const [i,[side,d]] of trees.entries()){
  const [x,z]=road.at(t0-d,side*(side<0?6.47:7.78)),y=grade(x,z),h=5.7+i%3*.31;
  const size={x,z,w:.72,d:.72,yaw:0};
  if(!clear(size))continue;
  placed.push(size);api.block?.(x,z,.48,.48,0);
  const foot=new T.Vector3(x,y-.05,z),c=new T.Vector3(x+side*.22,y+h*.58,z-.14);
  trunkSpan(foot,c,trunk);
  // A spreading verge canopy, not a spherical foreground billboard.
  for(let j=0;j<4;j++){
   const a=j*1.89+i*.81,k=1.15+j*.33;
   const top=new T.Vector3(x+Math.cos(a)*k,y+h*.79+(j%3)*.43,z+Math.sin(a)*k);
   trunkSpan(c,top,branches);
   for(let n=0;n<(lite?2:4);n++){
    const aa=n*1.98+j, m=new T.Mesh(leafGeo,canopy[(n+j+i)%3]);
    m.position.copy(top).add(new T.Vector3(Math.cos(aa)*.85,.39+n*.25,Math.sin(aa)*.85));
    m.scale.set(1.36+n*.17,.69+(j%3)*.23,1.33+n*.11);m.rotation.y=aa;stage(m);
   }
  }
 }
 for(const {geometry,material,rows} of instances.values()){
  const batch=new T.InstancedMesh(geometry,material,rows.length);
  rows.forEach((m,i)=>batch.setMatrixAt(i,m));batch.computeBoundingSphere();
  batch.castShadow=!lite;batch.name='Jalan Malinja / verge planting';root.add(batch);
 }
 return placed;
}
