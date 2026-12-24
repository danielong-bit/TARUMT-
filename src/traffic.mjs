import {lane} from './lane.mjs';
import {groundedCompact} from './campus-packs/parked-compact-pose.mjs';
import {roundBends} from './overview/approaches.mjs';

function geometry(T,variant,paint){
 // Reuse the same tyre contact points, glass, trim and bodywork as parked cars.
 const vertices=[],colors=[],lamps=[],tint=new T.Color();
 function face(points,color,mode,shade=1){
  tint.set(color);
  for(let j=2;j<points.length;j++)for(const k of [0,j-1,j]){
   const value=Array.isArray(shade)?shade[k]:shade;
   colors.push(tint.r*value,tint.g*value,tint.b*value);
   // The chrome trim also uses the headlamp paint, but sits amidships.
   lamps.push(color===12505298&&points[k][2]>1.5?1:color===9118752||color===15099977?-1:0);
   vertices.push(...points[k]);
  }
 }
 groundedCompact({face},null,0,0,0,variant,paint,()=>0);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('lamp',new T.Int8BufferAttribute(lamps,1));
 geo.computeVertexNormals();
 return geo;
}

export function trafficRoutes(roads,overview){
 const road=id=>roads.find(r=>r[3]===id)[1];
 const west=road('malinja-west'),link=road('gate1-to-gate2'),front=road('existing-jalan-malinja'),bend=road('malinja-bend');
 const outer=lane(roundBends([...west,...link.slice(0,-1).reverse(),...front.slice(1),...bend.slice(1)],5));
 // Continue round both ends instead of teleporting from east to west.
 const circulation=[];
 for(const dir of [1,-1]){
  for(let s=0;s<outer.length;s+=1.2){
   const {x,z}=outer.at(dir>0?s:outer.length-s,dir*1.63);
   circulation.push([x,z]);
  }
  const {x,z,dx,dz}=outer.at(dir>0?outer.length:0);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/12,r=dir*1.63;
   circulation.push([x+r*(dz*Math.cos(a)+dx*Math.sin(a)),z+r*(-dx*Math.cos(a)+dz*Math.sin(a))]);
  }
 }
 circulation.push(circulation[0]);
 const routes=[{line:lane(circulation),speed:7.65,spacing:45}];
 if(overview){
  // Join the campus drives at Gate 1, the hostel fork, and the east exit.
  const library=road('library-to-east'),east=road('east-campus'),apron=road('gate1-apron');
  function nearest(points,[x,z]){
   const dist=([a,b])=>Math.hypot(a-x,b-z);
   return points.reduce((best,p,i)=>dist(p)<dist(points[best])?i:best,0);
  }
  const loop=[...apron.slice().reverse(),...road('gate1-to-library').slice(1),
   ...library.slice(1,nearest(library,east[0])),...east,
   ...bend.slice(0,nearest(bend,east.at(-1))).reverse(),apron.at(-1)];
  // Offset the centreline first, then fillet the joins. Widen at the guard
  // booth and use the outer through lane where the circuit shares Malinja.
  const src=lane(roundBends(loop,6)),points=[];
  const tail=lane([east.at(-1),...bend.slice(0,nearest(bend,east.at(-1))).reverse(),apron.at(-1)]);
  for(let i=0;i<src.length;i+=1.1){
   const remaining=src.length-i;
   const widen=Math.max((46-i)/17,(tail.length-remaining-1)/11);
   const width=1.49+2.55*Math.max(0,Math.min(1,widen));
   const {x:X,z:Z}=src.at(i,width,2);
   points.push([X,Z]);
  }
  points.push(points[0]);
  routes.push({line:lane(roundBends(points,3)),speed:4.85,spacing:61});
 }
 return routes;
}

export function traffic(T,scene,roads,level,overview,lite){
 const vehicles=[];
 for(const route of trafficRoutes(roads,overview)){
  const n=Math.max(1,Math.floor(route.line.length/(route.spacing*(lite?1.38:1))));
  for(let i=0;i<n;i++)vehicles.push({...route,start:route.line.length*(i+.26+.15*Math.sin(i*7))/n});
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:!overview});
 const power={value:0};
 material.onBeforeCompile=shader=>{
  shader.uniforms.headlights=power;
  shader.vertexShader='attribute float lamp;varying float signal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nsignal=lamp;');
  shader.fragmentShader='uniform float headlights;varying float signal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=headlights*(vec3(2.6,2.52,2.16)*max(0.,signal)+vec3(1.55,.034,.009)*max(0.,-signal));
   #include <opaque_fragment>
  `);
 };
 const batches=[3,7,0,1,4,8].map((paint,i)=>{
  const mesh=new T.InstancedMesh(geometry(T,i%4,paint),material,Math.ceil(vehicles.length/6));
  mesh.name='Jalan Malinja · moving traffic';mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.receiveShadow=true;
  if(overview)mesh.geometry.computeBoundingSphere();
  scene.add(mesh);return mesh;
 });
 const transform=new T.Object3D();
 // Frusta live in each batch's local space. This preserves conservative
 // car bounds even if a parent later gains a non-uniform world transform.
 // Allocate just once, and leave the walking renderer's behavior untouched.
 const frusta=overview?batches.map(()=>new T.Frustum()):null;
 const view=overview?new T.Matrix4():null,clip=overview?new T.Matrix4():null,sphere=overview?new T.Sphere():null;
 let previous;
 return function update(time,player=null,enabled=true,night=0,camera=null){
  power.value=night;
  for(const mesh of batches){mesh.visible=enabled;mesh.count=0;}
  if(!enabled)return;
  const dt=previous===undefined?0:Math.min(.12,Math.max(0,time-previous));
  previous=time;
  const cull=!!(overview&&camera?.isCamera);
  if(cull){
   view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   for(let i=0;i<batches.length;i++){
    const batch=batches[i];batch.updateWorldMatrix(true,false);
    frusta[i].setFromProjectionMatrix(clip.multiplyMatrices(view,batch.matrixWorld),camera.coordinateSystem,camera.reversedDepth);
   }
  }
  vehicles.forEach((car,i)=>{
   const {line,speed,start}=car;
   const t=player?(car.position??start):(start+time*speed)%line.length;
   const {x,z,dx,dz}=line.at(t);
   const separation=player?Math.hypot(x-player.x,z-player.z):0;
   // Walking uses one circuit. Brake in the player's lane only and keep
   // a car-length gap behind the next vehicle, even outside the draw radius.
   let centerY;
   if(player){
    const next=vehicles[(i+1)%vehicles.length];
    const gap=((next.position??next.start)-t+line.length)%line.length;
    let pace=Math.min(1,Math.max(0,(gap-5.5)/7));
    if(separation<12)centerY=level(x,z);
    if(separation<12&&Math.abs(player.y-centerY)<2.4){
     const forward=(player.x-x)*dx+(player.z-z)*dz;
     const lateral=(player.x-x)*dz-(player.z-z)*dx;
     if(forward>0&&Math.abs(lateral)<1.6)pace=Math.min(pace,Math.max(0,(forward-3.65)/6));
    }
    car.position=(t+speed*dt*pace)%line.length;
    if(separation>110)return;
   }
   const slope=(u,v)=>(level(x+u,z+v)-level(x-u,z-v))/2;
   // The braking height and the vehicle's centre height are the same
   // sample. Keep the four independent slope probes, but don't query the
   // graded road twice when a car is near enough to interact with a player.
   const y=centerY??level(x,z);
   transform.position.set(x,y+.02,z);
   transform.rotation.set(-Math.atan(slope(dx,dz)),Math.atan2(dx,dz),Math.atan(slope(dz,-dx)),'YXZ');
   transform.updateMatrix();
   const index=i%batches.length,batch=batches[index];
   if(cull){
    sphere.copy(batch.geometry.boundingSphere).applyMatrix4(transform.matrix);
    // Instance matrices are stored as Float32 on the GPU. A millimetre of
    // headroom avoids rejecting a touching car because of that rounding.
    sphere.radius+=.001;
    if(!frusta[index].intersectsSphere(sphere))return;
   }
   batch.setMatrixAt(batch.count++,transform.matrix);
  });
  for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true;
 };
}
