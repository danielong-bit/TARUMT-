import {publicGateStop} from './gate-bus-stop.mjs';
// Gate 1 public frontage. User aerial 41964 establishes the two street
// faces: fenced Arena verge and a low row of houses opposite it. Game-scale
// dimensions and individual house facades are representative, not surveyed.
import {buildEcology} from './ecology.mjs';
import {dist} from './campus-packs/campus-road-math.mjs';
import {gateLocal} from './campus-packs/campus-road-plan.mjs';

export const frontageFenceOffset=10.81;
export const frontageFenceRuns=[[10.6,16.1],[22.4,29.4]];
export const oppositeWalkWidth=t=>.70+1.12*Math.min(1,Math.max(0,(t-8)/5));
export function oppositeWalkPoint(q,t,f=.50){
 const onward=q.at(t,-8.22-oppositeWalkWidth(t)*f);
 if(t>=5)return onward;
 const [x,z]=gateLocal(37.88,32.29+.26+2.12*f),base=q.at(0,-8.22-.70*f);
 const n=t/5,blend=1-n*n*(3-2*n);
 return [onward[0]+(x-base[0])*blend,onward[1]+(z-base[1])*blend];
}
const roofPalette=['#895c4f','#605c58','#a2a2a0','#725b52'];
const wallPalette=['#bcb4a2','#d0c9b9','#a7ada9','#c3b9aa'];
export function frontageHomeSites(q){
 const specs=[{x:33.05,z:66.7,yaw:.55,w:4.4,d:4.5,kind:1}];
 for(const [t,w,d,kind] of [[11.92,4.65,5.50,0],[19.68,4.85,5.93,1],[27.76,5.02,5.70,2],[33.60,4.66,5.95,3],[41.28,4.64,5.71,1]]){
  const [x,z]=q.at(t,-13.15),[dx,dz]=q.dir(t);
  specs.push({x,z,yaw:Math.atan2(-dz,dx),w,d,kind});
 }
 // Set the street-facing awning and its posts behind the public path.
 return specs.map(({x,z,yaw,...site})=>({x:x+1.2*Math.sin(yaw),z:z+1.2*Math.cos(yaw),yaw,...site}));
}
export function buildArenaPublicStreet(T,a,q){
 const {scene,block}=a;
 const mat=(name,color)=>new T.MeshStandardMaterial({name,color,roughness:.89});
 const slab=mat('Arena exterior / pale concrete','#a7a397'), fence=mat('Arena exterior / dark steel','#4b5351');
 const glass=mat('Arena exterior / shaded glazing','#3c4948'),metal=mat('Arena exterior / window grille','#92958d'),wood=mat('Arena exterior / doors','#77675a');
 const roof=roofPalette.map(color=>mat('Arena exterior / weathered roof',color));
 const plaster=wallPalette.map(color=>mat('Arena exterior / stucco',color));
 const geo=new T.BoxGeometry(), dummy=new T.Object3D(), pool=new Map();
 function batch(m,x,y,z,w,h,d,yaw=0,pitch=0,roll=0,pin=[x,z]){
  if(!pool.has(m))pool.set(m,[]);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
  pool.get(m).push([dummy.matrix.clone(),pin]);
 }
 // Extend the opposite walk with small graded strips, outside the existing
 // curb. On the very tight curve, clamp the width taper to prevent folding.
 const v=[],idx=[],uv=[],N=184;
 for(let j=0;j<=N;j++){
  const t=46*j/N;
  for(let k=0;k<=3;k++){
   const [x,z]=oppositeWalkPoint(q,t,k/3);
   v.push(x,.116,z);uv.push(x*.46,z*.46);
   if(j&&k){const b=j*4+k;idx.push(b-5,b-4,b-1,b-4,b,b-1);}
  }
 }
 const pavement=new T.BufferGeometry();
 pavement.setAttribute('position',new T.Float32BufferAttribute(v,3));pavement.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 pavement.setIndex(idx);pavement.computeVertexNormals();
 const footway=new T.Mesh(pavement,slab);
 footway.name='Arena exterior / opposite public footway';footway.userData.gradeSurface=true;footway.receiveShadow=true;scene.add(footway);

 // Public roadside parking in the oblique architect photographs is
 // separate from the yellow BAS bay. Add short curbside strokes after
 // the modeled stop only; do not paint in the boarding or approach area.
 const ticks=[],tickIndices=[];
 function parkingTick(t,a,b){
  const n=ticks.length/3;
  for(const [station,lat] of [[t,a],[t+.071,a],[t+.071,b],[t,b]]){
   const [x,z]=q.at(station,lat);ticks.push(x,.079,z);
  }
  if(a<b)tickIndices.push(n,n+1,n+3,n+1,n+2,n+3);
  else tickIndices.push(n,n+3,n+1,n+1,n+3,n+2);
 }
 for(const t of [11.4,16.6,21.8,27,32.2,37.4,42.6])parkingTick(t,-6.18,-4.71);
 for(const d of [2.8,8.1,13.4,18.7])parkingTick(publicGateStop.end+d,q.half-.31,q.half-1.78);
 const marks=new T.BufferGeometry();
 marks.setAttribute('position',new T.Float32BufferAttribute(ticks,3));marks.setIndex(tickIndices);marks.computeVertexNormals();
 const paint=new T.Mesh(marks,mat('Arena exterior / worn amber paint','#b7a371'));
 paint.name='Arena exterior / roadside parking ticks';paint.userData.gradeSurface=true;paint.receiveShadow=true;scene.add(paint);

 // Pale masonry posts and dark vertical infill behind the public sidewalk.
 // Keep the already modelled stop's middle fence and leave both drive mouths open.
 for(const [lo,hi] of frontageFenceRuns){
  const count=Math.ceil((hi-lo)/2.1);
  for(let i=0;i<=count;i++){
   const t=lo+(hi-lo)*i/count,[x,z]=q.at(t,frontageFenceOffset),[dx,dz]=q.dir(t);
   batch(slab,x,.73,z,.115,1.41,.12,Math.atan2(-dz,dx));
   if(i===count)continue;
   const t1=t+(hi-lo)/count,[nx,nz]=q.at(t1,frontageFenceOffset),d=dist([x,z],[nx,nz]),yaw=Math.atan2(z-nz,nx-x);
   const at=f=>[x+(nx-x)*f,z+(nz-z)*f];
   const [cx,cz]=at(.5);
   batch(slab,cx,.116,cz,d,.23,.19,yaw);
   for(const y of [.37,1.19])batch(fence,cx,y,cz,d,.036,.037,yaw);
   for(let k=1;k<=7;k++){const [px,pz]=at(k/8);batch(fence,px,.79,pz,.028,.86,.035,yaw);}
   block(cx,cz,d,.16,yaw);
  }
 }
 // Distinct single-storey domestic silhouettes, not cloned commercial shutters.
 for(const [i,{x,z,yaw,w,d,kind}] of frontageHomeSites(q).entries()){
  const H=[2.57,2.78,2.53,2.72][kind],c=Math.cos(yaw),s=Math.sin(yaw),pin=[x,z];
  const b=(u,y,v,sx,sy,sz,m,p=0,r=0)=>{
   batch(m,x+u*c+v*s,y,z-u*s+v*c,sx,sy,sz,yaw,p,r,pin);
  };
  b(0,-.25,0,w+.14,.65,d+.14,slab);
  b(0,H/2,0,w,H,d,plaster[(i+kind)%4]);
  block(x,z,w,d,yaw);
  if(kind===1||kind===3){
   for(const side of [-1,1])b(side*(w/4+.075),H+.33,0,w*.557,.115,d+.45,roof[kind],0,-side*.26);
   b(0,H+.65,0,.113,.065,d+.49,roof[kind]);
  }else{
   for(const side of [-1,1])b(0,H+.40,side*(d/4+.08),w+.40,.118,d*.554,roof[kind],side*.255);
   b(0,H+.78,0,w+.46,.062,.10,roof[kind]);
  }
  // Close the actual triangular roof ends; otherwise the bright sky reads
  // through a seam between the wall and the thin roof slabs.
  const gable=new T.BufferGeometry(),vertices=[];
  for(const sign of [-1,1]){
   const along=kind===1||kind===3;
   const tri=along
     ?[[-w/2,H-.03,sign*d/2],[w/2,H-.03,sign*d/2],[0,H+.62,sign*d/2]]
     :[[sign*w/2,H-.03,-d/2],[sign*w/2,H-.03,d/2],[sign*w/2,H+.75,0]];
   if(along?sign<0:sign>0)tri.reverse();
   vertices.push(...tri.flat());
  }
  gable.setAttribute('position',new T.Float32BufferAttribute(vertices,3));gable.computeVertexNormals();
  const cap=new T.Mesh(gable,plaster[(i+kind)%4]);cap.position.set(x,0,z);cap.rotation.y=yaw;
  cap.userData.gradeAnchor=pin;cap.castShadow=!a.lite;cap.receiveShadow=true;scene.add(cap);
  // House plots are on the negative side of q's offset. In the box
  // transform local -v faces the road; local +v is the back yard.
  const front=d*.5;
  const facade=(u,y,v,w,h,d,m,pitch=0)=>b(u,y,-v,w,h,d,m,-pitch);
  facade(0,2.18,front+.46,w*.91,.105,1.16,i%3===0?roof[2]:roof[kind],.14);
  for(const side of [-1,1])facade(side*w*.40,1.09,front+.91,.055,2.13,.056,metal);
  facade(-w*.23,1.32,front+.024,w*.32,.78,.052,glass);
  for(let j=-2;j<=2;j++)facade(-w*.23+j*w*.052,1.32,front+.053,.025,.75,.022,metal);
  facade(w*.22,.97,front+.032,.78,1.90,.058,wood);
  facade(0,.108,front+.46,w*.92,.125,1.03,slab);
  facade(-w*.5+.08,1.10,front+.027,.047,2.2,.058,metal);
 }
 for(const [material,rows] of pool){
  const m=new T.InstancedMesh(geo,material,rows.length);
  m.name=material.name;m.castShadow=!a.lite;m.receiveShadow=true;
  m.userData.instanceGradePads=[];
  rows.forEach(([matrix,pin],i)=>{m.setMatrixAt(i,matrix);m.userData.instanceGradePads.push(pin);});
  m.computeBoundingSphere();scene.add(m);
 }
 // The waiting apron flares out to the fence between stations 15 and 24.
 // Keep all four shade canopies on its flanks; long fig roots would cross
 // the railings, the apron and its KL162 stop marker. Positions inferred.
 if(a.present&&a.after){
  const figs=[[11.2,10.10,.86],[14.4,10.16,1.10],[24.7,10.24,1.23],[28.6,10.24,.91]]
   .map(([t,offset,s])=>[...q.at(t,offset),s,-.025]);
  const trees=buildEcology(T,{...a,ecology:{figs,clearBoles:true,seed:41964,shadows:!a.lite,sprays:false,contacts:false}});
  for(const {x,z,r} of trees.trunks)block(x,z,r*1.15,r*1.15);
 }
}
