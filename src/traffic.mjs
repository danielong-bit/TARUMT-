import {lane} from './lane.mjs';
import {CAR_SPECS} from './campus-packs/campus-road-cars.mjs';
import {groundedCompact} from './campus-packs/parked-compact-pose.mjs';
import {roundBends} from './overview/approaches.mjs';

function geometry(T,variant,paint){
 // Reuse the same tyre contact points, glass, trim and bodywork as parked cars.
 const vertices=[],colors=[],lamps=[],wheelIds=[],contacts=Array.from({length:4},()=>new Map()),tint=new T.Color();
 function face(points,color,mode,shade=1,tyre=0){
  tint.set(color);
  if(tyre&&color===2368810)for(const p of points)if(p[1]<.16)contacts[tyre-1].set(p.map(v=>v.toFixed(6)).join(':'),p);
  for(let j=2;j<points.length;j++)for(const k of [0,j-1,j]){
   const value=Array.isArray(shade)?shade[k]:shade;
   colors.push(tint.r*value,tint.g*value,tint.b*value);
   // The chrome trim also uses the headlamp paint, but sits amidships.
   lamps.push(color===12505298&&points[k][2]>1.5?1:color===9118752||color===15099977?-1:0);
   vertices.push(...points[k]);wheelIds.push(tyre);
  }
 }
 groundedCompact({face,forWheel(side,end){const tyre=1+(side>0?2:0)+(end>0?1:0);return {face:(p,c,m,v)=>face(p,c,m,v,tyre)};}},null,0,0,0,variant,paint,()=>0);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('lamp',new T.Int8BufferAttribute(lamps,1));
 geo.setAttribute('tyreIndex',new T.Int8BufferAttribute(wheelIds,1));
 geo.userData.tyreContacts=contacts.map(p=>[...p.values()].map(v=>v.map(Math.fround)));
 geo.computeVertexNormals();
 return geo;
}

export function trafficRoutes(roads,overview){
 const road=id=>roads.find(r=>r[3]===id)[1];
 const west=road('malinja-west'),link=road('gate1-to-gate2'),front=road('existing-jalan-malinja'),bend=road('malinja-bend');
 const outer=lane(roundBends([...west,...link.slice(0,-1).reverse(),...front.slice(1),...bend.slice(1)],5));
 // Continue round both ends instead of teleporting from east to west.
 const circulation=[],margin=4.7,far=outer.length-margin;
 for(const dir of [1,-1]){
  for(let s=margin;s<far;s+=1.2){
   const {x,z}=outer.at(dir>0?s:outer.length-s,dir*1.63);
   circulation.push([x,z]);
  }
  const {x,z,dx,dz}=outer.at(dir>0?far:margin);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/12,r=dir*1.63;
   circulation.push([x+r*(dz*Math.cos(a)+dx*Math.sin(a)),z+r*(-dx*Math.cos(a)+dz*Math.sin(a))]);
  }
 }
 circulation.push(circulation[0]);
 const routes=[{line:lane(circulation),speed:overview?5.4:7.65,spacing:overview?67:45}];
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

export function traffic(T,scene,roads,level,overview,lite,pavement=null){
 const usual=[];
 for(const route of trafficRoutes(roads,overview)){
  const n=Math.max(1,Math.floor(route.line.length/(route.spacing*(lite?1.38:1))));
  for(let i=0;i<n;i++)usual.push({...route,paint:usual.length%6,start:route.line.length*(i+.26+.15*Math.sin(i*7))/n});
 }
 // Reserve slots on the same six batches. Merge into open gaps only on a
 // change to rush hour, preserving the position and paint of existing cars.
 const spare=overview?[]:Array.from({length:Math.ceil(usual.length/2)},(_,i)=>({paint:(usual.length+i)%6}));
 let vehicles=usual;
 function rushFleet(player){
  const fleet=[];
  usual.forEach((car,i)=>{
   fleet.push(car);
   if(i%2)return;
   const {line,speed}=car,following=usual[(i+1)%usual.length];
   const at=car.position??car.start,gap=((following.position??following.start)-at+line.length)%line.length;
   if(gap<24)return;
   const position=(at+gap/2)%line.length,sample=line.at(position);
   if(Math.hypot(sample.x-player.x,sample.z-player.z)<12)return;
   fleet.push(Object.assign(spare[i/2],{line,speed,position,sample,solvedAt:undefined}));
  });
  return fleet;
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:!overview});
 const power={value:0};
 material.customProgramCacheKey=()=>'campus-traffic-v1';
 const bounds=overview&&level.heightBounds?.();
 // Only the static terrain and pavement indices guarantee stable samples.
 // A caller supplying an arbitrary level function may vary it each frame.
 const cache=!!(bounds||pavement);
 if(cache)for(const car of usual.concat(spare)){
  car.matrix=new T.Matrix4();car.lifts=new Float64Array(4);
 }
 material.onBeforeCompile=shader=>{
  shader.uniforms.headlights=power;
  shader.vertexShader='attribute float lamp;attribute float tyreIndex;attribute vec4 tyreLift;varying float signal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nsignal=lamp; if(tyreIndex>0.5) transformed.y += tyreIndex<1.5?tyreLift.x:tyreIndex<2.5?tyreLift.y:tyreIndex<3.5?tyreLift.z:tyreLift.w;');
  shader.fragmentShader='uniform float headlights;varying float signal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=sqrt(headlights)*(vec3(3.18,3.23,3.35)*max(0.,signal)+vec3(2.32,.023,.006)*max(0.,-signal));
   #include <opaque_fragment>
  `);
 };
 const batches=[3,7,0,1,4,8].map((paint,i)=>{
  const mesh=new T.InstancedMesh(geometry(T,i%4,paint),material,Math.ceil((usual.length+spare.length)/6));
  mesh.name='Jalan Malinja · moving traffic';mesh.frustumCulled=!overview;
  mesh.geometry.setAttribute('tyreLift',new T.InstancedBufferAttribute(new Float32Array(4*mesh.instanceMatrix.count),4));
  mesh.geometry.getAttribute('tyreLift').setUsage(T.DynamicDrawUsage);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.receiveShadow=true;
  mesh.geometry.computeBoundingSphere();
  if(!overview)mesh.boundingSphere=new T.Sphere();
  mesh.lastFit=new Array(mesh.instanceMatrix.count);mesh.fitAt=new Float64Array(mesh.instanceMatrix.count);
  scene.add(mesh);return mesh;
 });
 const transform=new T.Object3D(),contacts=new Float64Array(4),scratch=new Float64Array(4),sphere=new T.Sphere();
 // Frusta live in each batch's local space. This preserves conservative
 // car bounds even if a parent later gains a non-uniform world transform.
 // Walking uses batch bounds instead, so reflected views still see cars.
 const frusta=overview?batches.map(()=>new T.Frustum()):null;
 const view=overview?new T.Matrix4():null,clip=overview?new T.Matrix4():null;
 let previous;
 return function update(time,player=null,enabled=true,night=0,camera=null,rush=false){
  power.value=night;
  for(const mesh of batches){
   mesh.visible=enabled;mesh.count=0;mesh.fitChanged=false;
   if(!overview)mesh.boundingSphere.makeEmpty();
  }
  if(!enabled){previous=undefined;return;}
  if(rush&&player&&!overview){
   if(vehicles===usual)vehicles=rushFleet(player);
  }else vehicles=usual;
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
  // The last car must measure the same pre-step gap as the others, even
  // after the first car has advanced around the closed circuit.
  const firstPosition=vehicles[0].position??vehicles[0].start;
  vehicles.forEach((car,i)=>{
   const {line,speed,start}=car;
   let t=player?(car.position??start):(start+time*speed)%line.length;
   let sample=player&&car.sample||line.at(t);
   // Walking uses one circuit. Brake in the player's lane only and keep
   // a car-length gap behind the next vehicle, even outside the draw radius.
   if(player){
    const {x,z,dx,dz}=sample,next=vehicles[i+1];
    const gap=((next?.position??next?.start??firstPosition)-t+line.length)%line.length;
    let pace=Math.min(1,Math.max(0,(gap-5.5)/7));
    if(Math.hypot(x-player.x,z-player.z)<12&&Math.abs(player.y-level(x,z))<2.4){
     const forward=(player.x-x)*dx+(player.z-z)*dz;
     const lateral=(player.x-x)*dz-(player.z-z)*dx;
     if(forward>0&&Math.abs(lateral)<1.6)pace=Math.min(pace,Math.max(0,(forward-3.65)/6));
    }
    car.position=(t+speed*dt*pace)%line.length;
    // Draw this step and reuse its centreline sample for the next brake
    // check. Waiting one more frame here causes jolts on uneven frame times.
    if(car.position!==t){t=car.position;sample=line.at(t);}
    car.sample=sample;
    if(Math.hypot(sample.x-player.x,sample.z-player.z)>110)return;
   }
   const {x,z,dx,dz}=sample;
   const index=car.paint,batch=batches[index],geo=batch.geometry;
   const matrix=cache?car.matrix:transform.matrix,lifts=cache?car.lifts:scratch;
   if(!cache||car.solvedAt!==t){
    const [W,L]=CAR_SPECS[index%4],track=W+.044-.1025,axle=L*.64;
    // Four full grade queries determine the wheel centres and deck.
    let j=0;
    for(const side of [-1,1])for(const end of [-1,1]){
     const u=side*track,v=end*axle;
     contacts[j++]=level(x+dz*u+dx*v,z-dx*u+dz*v);
    }
    const y=(contacts[0]+contacts[1]+contacts[2]+contacts[3])*.25;
    const roll=(contacts[2]+contacts[3]-contacts[0]-contacts[1])/(4*track);
    const pitch=(contacts[1]+contacts[3]-contacts[0]-contacts[2])/(4*axle);
    transform.position.set(x,y,z);transform.rotation.set(0,Math.atan2(dx,dz),0);
    transform.updateMatrix();
    if(cache){car.solvedAt=undefined;matrix.copy(transform.matrix);}
    matrix.elements[1]=roll;matrix.elements[9]=pitch;
    sphere.copy(geo.boundingSphere).applyMatrix4(matrix);
    if(cull&&bounds){
     // All tyre heights are convex samples of the same terrain grid.
     // Even its full height range plus the worst local grade correction
     // can often exclude a car before the detailed tyre probes.
     const g=geo.boundingSphere;
     const limit=Math.max(y-bounds.min.y,bounds.max.y-y)
      +Math.abs(roll)*(g.radius+Math.abs(g.center.x))
      +Math.abs(pitch)*(g.radius+Math.abs(g.center.z))
      +g.radius+Math.abs(g.center.y);
     const radius=sphere.radius;
     sphere.radius+=limit+.001;
     if(!frusta[index].intersectsSphere(sphere))return;
     sphere.radius=radius;
    }
    let maxLift=0;
    for(let wheel=0;wheel<4;wheel++){
     let lift=-Infinity;
     for(const [u,h,v] of geo.userData.tyreContacts[wheel]){
      const px=x+dz*u+dx*v,pz=z-dx*u+dz*v;
      // As on the shuttle, sample the actual pavement at every tread
      // point with its own wheel's centre as the height reference. Keep
      // the full grade path at road edges and discontinuities.
      const ref=contacts[wheel],hit=pavement?.(px,pz,ref);
      const top=hit!=null&&Math.abs(hit-ref)<.2?hit:level(px,pz);
      lift=Math.max(lift,top-(y+roll*u+pitch*v+h));
     }
     lifts[wheel]=lift;maxLift=Math.max(maxLift,Math.abs(lift));
    }
    car.maxLift=maxLift;
    if(cache)car.solvedAt=t;
   }else sphere.copy(geo.boundingSphere).applyMatrix4(matrix);
   // Include the shader's world-vertical suspension offsets. Walking
   // batches also enclose shear, not just the longest matrix column.
   sphere.radius+=.001+car.maxLift;
   if(cull&&!frusta[index].intersectsSphere(sphere))return;
   if(!overview){
    sphere.radius+=geo.boundingSphere.radius*Math.hypot(matrix.elements[1],matrix.elements[9]);
    batch.boundingSphere.union(sphere);
   }
   const slot=batch.count++;
   if(cache&&batch.lastFit[slot]===car&&batch.fitAt[slot]===t)return;
   geo.getAttribute('tyreLift').setXYZW(slot,lifts[0],lifts[1],lifts[2],lifts[3]);
   batch.setMatrixAt(slot,matrix);batch.fitChanged=true;
   batch.lastFit[slot]=car;batch.fitAt[slot]=t;
  });
  for(const mesh of batches)if(mesh.fitChanged){mesh.instanceMatrix.needsUpdate=true;mesh.geometry.getAttribute('tyreLift').needsUpdate=true;}
 };
}
