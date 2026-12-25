import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {busCircuitLength as length,busDimensions as dim,campusBusPose,installCampusBus} from '../src/life-campus-bus.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {parkingRow} from '../src/campus-packs/campus-road-cars.mjs';
const step=(bus,n,p=null,era=0)=>{for(let i=0;i<n;i++)bus.tick(i*.04,.04,p,null,era);};
test('closed shuttle circuit: sampled body stays on driveable asphalt and clear of parked vehicles',()=>{
 const road=createRoadIndex({recurve:true}),cols=[{x:-81.66,z:91.4,w:2.45,d:8.65}];
 parkingRow(new Proxy({},{get:()=>()=>{}}),{block:(x,z,w,d,yaw)=>cols.push({x,z,w,d,yaw})});
 const mover=createVerticalMover({field:createSupportField({ground:campusProfile}),world:worldV7,colliders:cols});
 let samples=0;
 for(let s=0;s<length;s+=.16){const f=campusBusPose(s);for(let i=-2;i<=2;i++)for(let j=-5;j<=5;j++){
  const x=f.x+i*dim.width/4*f.dz+j*dim.length/10*f.dx,z=f.z-i*dim.width/4*f.dx+j*dim.length/10*f.dz;
  assert(road.near([x,z],0,null,'road'),'pavement missing at '+[x,z]);assert(mover.open(x,campusProfile(x,z)+.38,z,2.85),'parked vehicle contact');samples++;
 }}
 assert(samples>59000);const start=campusBusPose(0),end=campusBusPose(length-.001);
 assert(Math.hypot(start.x-end.x,start.z-end.z)<.002&&Math.abs(start.yaw-end.yaw)<.003);
});
test('shuttle arrives alongside the bay, holds while boarding, then drives a complete circuit',()=>{
 const bus=installCampusBus(T,new T.Scene()),observer={x:-77.72,y:campusProfile(-77.72,72),z:72};
 let door=false,departure=false,arrivals=0,prev=bus.stats(),at=null;
 for(let i=0;i<2600&&arrivals<2;i++){
  step(bus,1,observer);const st=bus.stats();
  assert(st.visible);assert.notEqual(st.status,'yielding','does not stop for a person on the covered platform');
  assert(Math.hypot(st.x-prev.x,st.z-prev.z)<.20,'never teleports across the route');
  assert(st.totalDistance>=prev.totalDistance&&Math.abs(st.wheelAngle-prev.wheelAngle)<Math.PI*2);
  if(st.door>.9){door=true;assert.equal(st.speed,0);assert.deepEqual([st.x,st.z],dim.stop);if(!at)at=st;else assert.equal(st.wheelAngle,at.wheelAngle);}
  if(door&&st.speed>1){departure=true;at=null;assert.equal(st.door,0);}
  arrivals=st.stops;prev=st;
 }
 assert(door&&departure&&arrivals===2);bus.dispose();
});
test('player ahead is yielded to; moving away releases the brake; no present-era bus in 2126',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0});
 for(let i=0;i<2000;i++){step(bus,1);const st=bus.stats();if(st.stops===1&&st.distance>4&&st.speed>2)break;}const st=bus.stats();assert(st.stops===1&&st.speed>2,'departed after dwell');const q=campusBusPose(st.distance),p={x:q.x+q.dx*4.4,z:q.z+q.dz*4.4,y:0};
 step(bus,130,p);const held=bus.stats();assert.equal(held.status,'yielding');assert.equal(held.speed,0);
 assert(Math.hypot(p.x-held.x,p.z-held.z)>dim.length*.5+.3);step(bus,30);assert(bus.stats().speed>0);
 step(bus,3,null,1);const hidden=bus.stats();step(bus,20,null,1);assert(!hidden.visible&&bus.stats().distance===hidden.distance);
 step(bus,2,null,0);assert(bus.stats().visible);bus.enable(false);step(bus,4);assert(!bus.stats().visible);bus.enable(true);step(bus,2);assert(bus.stats().visible);
 bus.dispose();assert.equal(scene.children.length,0);
});
test('rolling tyres use four independent contacts on sloped road grade, wheel rotation follows distance',()=>{
 const scene=new T.Scene(),g=(x,z)=>.04*x+.065*z,bus=installCampusBus(T,scene,{grade:g});
 step(bus,13);const root=scene.getObjectByName('TAR UMT / living shuttle');scene.updateMatrixWorld(true);
 const tyres=root.children.filter(o=>o.name==='Shuttle / tyre');assert.equal(tyres.length,4);
 const v=new T.Vector3();for(const tyre of tyres){tyre.getWorldPosition(v);assert(Math.abs(v.y-dim.wheelRadius-g(v.x,v.z)-.066)<1e-6);}
 const s=bus.stats();assert(Math.abs(s.wheelAngle-(s.totalDistance/dim.wheelRadius)%(Math.PI*2))<1e-8);
 bus.dispose();
});
test('a passenger boards only at the open kerb door, follows the existing circuit and exits only at a stop',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0}),p={x:-78.8,y:0,z:72.15};
 assert.equal(bus.canBoard(p),false);let boarded=false,departed=false;
 for(let i=0;i<600;i++){step(bus,1,p);if(bus.canBoard(p)){boarded=true;break;}}
 assert(boarded);assert(!bus.canBoard({x:-86,y:0,z:72.15}),'wrong side');
 bus.setPassenger(true);assert(bus.stats().passenger);assert.equal(bus.canBoard(p),false);
 const shell=scene.getObjectByName('Shuttle / coachwork'),cabin=scene.getObjectByName('Shuttle / passenger cabin');
 assert(cabin.visible&&!shell.parent.visible);let previous=bus.riderPose(),max=0;
 for(let i=0;i<2600;i++){
  step(bus,1,{x:previous.x,y:previous.y,z:previous.z});const st=bus.stats(),q=bus.riderPose();
  assert([q.x,q.y,q.z,q.yaw].every(Number.isFinite));max=Math.max(max,Math.hypot(q.x-previous.x,q.z-previous.z));previous=q;
  if(st.speed>0){departed=true;assert(!bus.canExit());assert.notEqual(st.status,'yielding');}
  if(departed&&st.stops===2&&bus.canExit())break;
 }
 assert(departed&&bus.canExit());assert(max<.25);
 bus.setPassenger(false);assert(cabin.visible&&shell.parent.visible);bus.dispose();
});

test('touring coach passenger cabin has five 2+2 rows and clear aisle, window and seated sightlines in both tiers',()=>{
 for(const lite of [false,true]){
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0,lite});bus.setPassenger(true);
  const cabin=scene.getObjectByName('Shuttle / passenger cabin');assert(cabin.visible);
  for(const name of ['Shuttle / reclining seats','Shuttle / cabin trim and racks','Shuttle / cabin lighting','Shuttle / cockpit'])assert(cabin.getObjectByName(name),name);
  assert.equal(cabin.userData.seatCount,20);assert(cabin.userData.aisleWidth>=.40);
  scene.updateMatrixWorld(true);const caster=new T.Raycaster();
  const ray=(x,y,z,dx,dy,dz)=>{const o=cabin.localToWorld(new T.Vector3(x,y,z)),v=new T.Vector3(dx,dy,dz).transformDirection(cabin.matrixWorld);caster.set(o,v);return caster.intersectObject(cabin,true);};
  // The aisle must not be blocked by any seat/armrests across five rows.
  assert((ray(0,1.35,-3.1,0,0,1)[0]?.distance??Infinity)>5.5);
  // The default rider is in a rear row with real cabin ahead, not outside or inside a seat.
  const eye=cabin.worldToLocal(new T.Vector3(...Object.values(bus.riderPose()).slice(0,3)));assert(eye.z<-2&&eye.y>1.8&&eye.y<2.1&&Math.abs(eye.x)<1.06);
  assert((ray(eye.x,eye.y,eye.z,0,0,1)[0]?.distance??Infinity)>.16);
  assert(ray(eye.x,eye.y,eye.z,-1,0,0)[0]?.distance===undefined||ray(eye.x,eye.y,eye.z,-1,0,0)[0].distance>.18);
  bus.dispose();
 }
});
test('coach texture and cabin light shaders are local, distinct and use built-in standard shading',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0});const cabin=scene.getObjectByName('Shuttle / passenger cabin');
 const trim=cabin.getObjectByName('Shuttle / cabin trim and racks').material,seat=cabin.getObjectByName('Shuttle / reclining seats').material;
 assert.notEqual(trim,seat);
 for(const m of [trim,seat]){const shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
  m.onBeforeCompile(shader);assert(shader.vertexShader.includes('vCoachLocal'));assert(shader.fragmentShader.includes('coachWeave'));assert(shader.fragmentShader.includes('coachLamp'));assert(shader.fragmentShader.includes('totalEmissiveRadiance'));}
 assert.notEqual(trim.customProgramCacheKey(),seat.customProgramCacheKey());assert.equal(cabin.userData.passengerSeats.length,6);assert(!cabin.userData.passengerSeats.some(s=>s.x===-.43&&s.z===-2.67));
 bus.dispose();
});
test('coach cabin roof and furnishings cast shadows and local material shades covered surfaces',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0});
 const cabin=scene.getObjectByName('Shuttle / passenger cabin');
 for(const name of ['Shuttle / cabin trim and racks','Shuttle / reclining seats','Shuttle / cockpit']){const object=cabin.getObjectByName(name);assert(object.castShadow&&object.receiveShadow);const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};object.material.onBeforeCompile(sh);assert(sh.fragmentShader.includes('coachOcclusion'));assert(sh.fragmentShader.includes('reflectedLight.directDiffuse *='));}
 bus.dispose();
});
test('coach has smooth padded cushions, automotive-style vents, separate steering wheel and two free passenger viewpoints',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0});const cabin=scene.getObjectByName('Shuttle / passenger cabin');
 assert(cabin.getObjectByName('Shuttle / padded upholstery'));assert(cabin.getObjectByName('Shuttle / adjustable circular air vents'));
 const wheel=cabin.getObjectByName('Shuttle / steering wheel pivot');assert(wheel&&wheel.children.length>0);
 scene.updateMatrixWorld(true);const a=bus.riderPose(0),b=bus.riderPose(1);assert(Math.hypot(a.x-b.x,a.z-b.z)>3);
 assert(!cabin.userData.passengerSeats.some(s=>s.x===.43&&s.z===1.21));assert.equal(bus.stats().occupants.driver,false);bus.dispose();
});
test('coach has see-through windshield, interior door leaves, visible dashboard gauges and speedometer tied to actual speed',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0}),cabin=scene.getObjectByName('Shuttle / passenger cabin');
 const glass=cabin.getObjectByName('Shuttle / panoramic cabin glass');assert(glass?.material.transparent&&glass.material.opacity<.25&&!glass.material.depthWrite&&!glass.castShadow);
 const door=cabin.getObjectByName('Shuttle / cabin door leaves');assert.equal(door.children.length,2);
 const needle=cabin.getObjectByName('Shuttle / speedometer needle');assert(needle&&needle.children.length>0);
 assert(cabin.getObjectByName('Shuttle / console details'));assert(cabin.getObjectByName('Shuttle / seatback convenience details'));
 let fastest=0,change=0,opened=false;const initial=needle.rotation.z;
 for(let i=0;i<1600;i++){step(bus,1);const s=bus.stats();fastest=Math.max(fastest,s.speed);change=Math.max(change,Math.abs(needle.rotation.z-initial));if(s.door>.8){opened=true;assert(Math.abs(door.children[0].rotation.y)>.5);}}
 assert(fastest>3&&change>.3&&opened);bus.dispose();
});
test('player boarding follows a continuous stair-to-aisle camera path while the bus remains stationary',()=>{
 const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0}),p={x:-78.8,y:.08,z:72.2};let found=false;
 for(let i=0;i<600;i++){step(bus,1,p);if(bus.canBoard(p)){found=true;break;}}assert(found);
 const start={x:p.x,y:p.y+1.68,z:p.z,yaw:0};bus.setPassenger(true,start);assert(bus.boarding());
 let prev=bus.riderPose(),n=0,maxStep=0;
 assert(Math.hypot(prev.x-start.x,prev.z-start.z)<.001);
 while(bus.boarding()&&n<500){step(bus,1);const q=bus.riderPose();maxStep=Math.max(maxStep,Math.hypot(q.x-prev.x,q.y-prev.y,q.z-prev.z));assert(bus.stats().speed===0);prev=q;n++;}
 assert(n>70&&n<400&&maxStep<.15&&!bus.boarding());assert.equal(bus.stats().passenger,true);bus.dispose();
});
test('boarding passenger routes begin on kerb, clear the door on steps then finish in separate seats',async()=>{
 const {makeCoachPath,coachNpcPath}=await import('../src/coach-boarding.mjs');
 for(let i=0;i<2;i++){const p=makeCoachPath(coachNpcPath(i));let a=p.sample(0);assert(a.x>3&&a.y<.2);let maxStep=0;
  for(let j=1;j<=160;j++){const b=p.sample(j/160);maxStep=Math.max(maxStep,Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z));assert(b.y<.71&&b.y>=0);a=b;}
  assert(maxStep<.11);assert(Math.abs(a.x)===.43&&a.y>.6);assert(a.z<.3);
 }
});

test('NPC and player boarding paths go round the existing Bay 2 barrier before crossing its x line',async()=>{
 const {makeCoachPath,coachNpcPath,coachPlayerPath}=await import('../src/coach-boarding.mjs'),stop=campusBusPose(0);
 for(const pts of [coachNpcPath(0),coachNpcPath(1),coachPlayerPath({x:3.53,y:1.77,z:2.58})]){
  const path=makeCoachPath(pts);
  for(let i=0;i<=500;i++){const q=path.sample(i/500),x=stop.x+q.x*stop.dz+q.z*stop.dx,z=stop.z-q.x*stop.dx+q.z*stop.dz;
   if(Math.abs(x+79.607)<.34)assert(z>73.48&&z<75.68,'barrier contact '+JSON.stringify({x,z}));
  }
 }
});
test('refined exterior uses genuinely curved coachwork and solid Sculta CAD rims within the proven vehicle envelope',async()=>{
 const {coachRimGeometry}=await import('../src/coach-rim-cad.mjs');
 for(const lite of [false,true]){
  const g=coachRimGeometry(T,lite);g.computeBoundingBox();const box=g.boundingBox.getSize(new T.Vector3());assert(Math.abs(box.x-.5)<.00001&&Math.abs(box.y-.5)<.00001&&Math.abs(box.z-.09)<.00001);assert(g.index.count/3===(lite?384:768));g.dispose();
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0,lite});
  const root=scene.getObjectByName('TAR UMT / living shuttle'),body=root.getObjectByName('Shuttle / rounded coach shell'),glass=root.getObjectByName('Shuttle / curved panorama glazing');
  assert(body&&glass);assert(glass.geometry.getAttribute('position').count>40);body.geometry.computeBoundingBox();const s=body.geometry.boundingBox.getSize(new T.Vector3());assert(s.x<=2.34&&s.z<=7.72&&s.y>2);
  assert(root.getObjectByName('Shuttle / sculpted lamps and mirrors'));assert(root.getObjectByName('Shuttle / illuminated exterior lenses'));bus.dispose();
 }
});

test('wheel arches are genuine openings in the body, not painted-on eyebrows',async()=>{
 const {coachWheelArchRadius}=await import('../src/coach-exterior.mjs');
 assert(coachWheelArchRadius>.415);
 for(const lite of [false,true]){
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0,lite});
  const body=scene.getObjectByName('Shuttle / rounded coach shell'),skin=new T.Mesh(body.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
  skin.updateMatrixWorld(true);
  for(const dir of [-1,1])for(const axle of [-2.02,2.02]){
   const hit=(y,z)=>new T.Raycaster(new T.Vector3(dir*1.6,y,z),new T.Vector3(-dir,0,0),0,.65).intersectObject(skin).length;
   assert.equal(hit(.65,axle),0,'tyre centre line must be open');
   assert.equal(hit(.79,axle),0,'upper tyre remains visible');
   assert(hit(.94,axle)>0,'body above arch is closed');
   assert(hit(.65,axle+(dir>0&&axle>0?-.65:.65))>0,'body beyond wheel is closed');
  }
  assert(scene.getObjectByName('Shuttle / real wheel well liners'));
  skin.material.dispose();bus.dispose();
 }
});


test('exterior windows are real openings with visible nearby furnished cabin, tinted transparent panes, and hollow exhausts',()=>{
 for(const lite of [true,false]){
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0,lite});
  const shell=scene.getObjectByName('Shuttle / coachwork').parent,cabin=scene.getObjectByName('Shuttle / passenger cabin');
  const front=scene.getObjectByName('Shuttle / curved panorama glazing'),side=scene.getObjectByName('Shuttle / clear exterior side glazing');
  assert(shell.visible&&cabin.visible);
  for(const pane of [front,side])assert(pane.material.transparent&&pane.material.opacity<.50&&!pane.material.depthWrite&&!pane.castShadow);
  const body=scene.getObjectByName('Shuttle / rounded coach shell'),skin=new T.Mesh(body.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));skin.updateMatrixWorld(true);
  const sideRay=new T.Raycaster(new T.Vector3(2,2.1,-.7),new T.Vector3(-1,0,0),0,1.1);
  const frontRay=new T.Raycaster(new T.Vector3(0,2.1,4.5),new T.Vector3(0,0,-1),0,1.2);
  assert.equal(sideRay.intersectObject(skin).length,0);
  assert.equal(frontRay.intersectObject(skin).length,0);
  assert(scene.getObjectByName('Shuttle / hollow exhaust outlets'));
  assert(scene.getObjectByName('Shuttle / rear lamp chrome bezels'));
  const status=bus.stats();step(bus,1,{x:status.x+60,z:status.z+60,y:status.y});
  assert(!cabin.visible&&front.material.opacity>.8);
  step(bus,1,{x:status.x+7,z:status.z,y:status.y});assert(cabin.visible&&front.material.opacity<.50);
  bus.setPassenger(true);assert(cabin.visible&&!shell.visible&&cabin.getObjectByName('Shuttle / panoramic cabin glass').visible);
  bus.setPassenger(false);assert(shell.visible&&cabin.visible&&!cabin.getObjectByName('Shuttle / panoramic cabin glass').visible);
  skin.material.dispose();bus.dispose();
 }
});

test('rear bumper has real holes around the two exhaust bore openings and no hazard sticker geometry',()=>{
 for(const lite of [false,true]){
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0,lite});
  const bumper=scene.getObjectByName('Shuttle / sculpted rear bumper apertures');
  assert(bumper&&scene.getObjectByName('Shuttle / hollow exhaust outlets'));
  const mesh=new T.Mesh(bumper.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld(true);
  const hits=(x,y)=>new T.Raycaster(new T.Vector3(x,y,-4.30),new T.Vector3(0,0,1),0,1).intersectObject(mesh).length;
  assert.equal(hits(-.84,.535),0);assert.equal(hits(.84,.535),0);assert(hits(0,.535)>0);assert(hits(.84,.67)>0);
  const coachwork=scene.getObjectByName('Shuttle / coachwork'),c=coachwork.geometry.attributes.color;
  for(const color of [0xc63b31,0xe7bc57]){const rgb=new T.Color(color);for(let i=0;i<c.count;i++)assert(Math.abs(c.getX(i)-rgb.r)+Math.abs(c.getY(i)-rgb.g)+Math.abs(c.getZ(i)-rgb.b)>.005);}
  const front=scene.getObjectByName('Shuttle / curved panorama glazing'),shader={fragmentShader:T.ShaderLib.physical.fragmentShader};
  front.material.onBeforeCompile(shader);assert(shader.fragmentShader.includes('coachGlassFresnel'));
  assert(scene.getObjectByName('Shuttle / curved swept headlamp pods'));assert(scene.getObjectByName('Shuttle / continuous pressed rear body'));
  mesh.material.dispose();bus.dispose();
 }
});

test('nearside glazed passenger door is a true body opening ahead of the front axle and aligned with boarding steps',async()=>{
 const {coachDoorZ,coachDoorHalfWidth}=await import('../src/coach-layout.mjs'),{coachNpcPath,coachPlayerPath}=await import('../src/coach-boarding.mjs');
 assert(coachDoorZ-coachDoorHalfWidth>2.02+.457);
 for(const lite of [true,false]){
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{lite,grade:()=>0}),body=scene.getObjectByName('Shuttle / rounded coach shell');
  const mesh=new T.Mesh(body.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld(true);
  const cast=(y,z)=>new T.Raycaster(new T.Vector3(1.7,y,z),new T.Vector3(-1,0,0),0,.85).intersectObject(mesh).length;
  assert.equal(cast(.86,coachDoorZ),0);assert.equal(cast(1.25,coachDoorZ),0);assert(cast(.53,coachDoorZ)>0);
  for(const route of [coachNpcPath(0),coachPlayerPath({x:3.5,y:1.77,z:2.4})])assert(route.some(([x,y,z])=>x>1.1&&x<1.4&&Math.abs(z-coachDoorZ)<.05));
  mesh.material.dispose();bus.dispose();
 }
});

test('all shuttle visits allow a useful 18-second stop, explicit requests hold once, never forever',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0}),p={x:-78.8,y:0,z:72.15};
 assert(bus.atPlatform(p));assert(!bus.requestStop({x:-94,y:0,z:72}));assert(bus.requestStop(p));assert(bus.serviceState().requested);
 let firstOpen=0,secondOpen=0,firstDeparted=false;
 for(let i=0;i<4400;i++){
  step(bus,1,p);const st=bus.stats();
  if(st.stops===1&&st.door>.8){firstOpen+=.04;assert.equal(st.speed,0);}
  if(st.stops===1&&st.speed>0)firstDeparted=true;
  if(st.stops===2&&st.door>.8)secondOpen+=.04;
  if(st.stops===2&&st.speed>0)break;
 }
 assert(firstDeparted&&firstOpen>28&&firstOpen<30.1,`first open ${firstOpen}`);
 assert(secondOpen>16&&secondOpen<18.1,`second open ${secondOpen}`);bus.dispose();
});
test('ground walking cannot clip through the live bus at its open stop or moving body; upper floors and hidden-era bus stay clear',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0}),field=createSupportField({ground:()=>0}),mover=createVerticalMover({field,world:worldV7});
 const blockAt=(pose,u,v)=>({x:pose.x+pose.dz*u+pose.dx*v,z:pose.z-pose.dx*u+pose.dz*v,y:0,supportId:'ground'});
 function approach(){
  const f=campusBusPose(bus.stats().distance),p=blockAt(f,3,0),begin={...p};
  assert(bus.walkOpen(p.x,p.y,p.z));
  mover.move(p,-4*f.dz,4*f.dx,.1,bus.walkOpen);
  const lateral=(p.x-f.x)*f.dz-(p.z-f.z)*f.dx;
  assert(lateral>=dim.width*.5+.31-1e-6&&lateral<3,`blocked side ${lateral}`);
  assert(Math.hypot(p.x-begin.x,p.z-begin.z)>1);
  assert(!bus.walkOpen(f.x,0,f.z));assert(bus.walkOpen(f.x,4,f.z));
 }
 approach(); // moving approach
 const observer={x:-78.8,y:0,z:72.15};let arrived=false;
 for(let i=0;i<800;i++){step(bus,1,observer);if(bus.canBoard(observer)){arrived=true;break;}}
 assert(arrived);approach(); // doorway is still solid to ordinary walking
 bus.setPassenger(true,{x:observer.x,y:1.68,z:observer.z,yaw:0});assert(bus.boarding());
 step(bus,300);assert(!bus.boarding());assert(bus.stats().passenger);bus.setPassenger(false);
 step(bus,1,null,1);const f=campusBusPose(bus.stats().distance);assert(bus.walkOpen(f.x,0,f.z));
 bus.dispose();
});

test('player enters the narrow coach aisle only after all first-stop boarders are seated',()=>{
 for(const lite of [true,false]){
  // Timing is independent of asynchronous skin decode; the scripted walkers
  // simulate even while their shared GLB is loading.
  const bus=installCampusBus(T,new T.Scene(),{grade:()=>0,lite,loadStudent:()=>new Promise(()=>{})}),p={x:-78.8,y:.08,z:72.15};
  for(let i=0;i<800&&!bus.canBoard(p);i++)step(bus,1,p);
  assert(bus.canBoard(p));bus.setPassenger(true,{x:p.x,y:1.76,z:p.z,yaw:0});assert(bus.boardingQueued());
  let moved=false,queued=0;
  for(let i=0;i<600&&bus.boarding();i++){
   step(bus,1);const st=bus.stats();assert.equal(st.speed,0);assert(st.door>.8);
   if(bus.boardingQueued())queued+=.04;
   if(st.boardingProgress>0){moved=true;assert.equal(st.boarders.seated,st.boarders.count,'no NPC in shared boarding path');}
  }
  assert(moved&&queued>(lite?7:9)&&!bus.boarding());bus.dispose();
 }
});

test('a kerb request during door closing smoothly reopens rather than snapping or clipping',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0}),p={x:-78.8,y:0,z:72.15};
 for(let i=0;i<1500;i++){step(bus,1,p);const s=bus.stats();if(s.stops===1&&s.dwell<.5&&s.door<.7&&s.door>.1)break;}
 const previous=bus.stats().door;assert(previous<.7&&previous>.1);assert(bus.requestStop(p));
 step(bus,1,p);assert(bus.stats().door>previous);assert(bus.stats().door-previous<.06);assert.equal(bus.stats().speed,0);
 for(let i=0;i<100&&!bus.canBoard(p);i++)step(bus,1,p);assert(bus.canBoard(p));bus.dispose();
});


test('a deliberate platform request alone wakes a disabled shuttle and allows the complete ride',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0,lite:true}),p={x:-78.8,y:0,z:72.15};
 bus.enable(false);const idle=bus.stats();step(bus,100,p);
 assert(!bus.stats().enabled&&!bus.stats().visible);assert.equal(bus.stats().distance,idle.distance);
 assert(!bus.requestStop(p));assert(!bus.requestStop({x:-94,y:0,z:72},{activate:true}));
 assert(!bus.stats().enabled);assert.deepEqual(bus.serviceState(),{requested:false,atStop:false,held:false});
 assert(bus.requestStop(p,{activate:true}));assert(bus.stats().enabled&&bus.serviceState().requested);
 for(let i=0;i<800&&!bus.canBoard(p);i++)step(bus,1,p);
 assert(bus.canBoard(p));assert(bus.stats().stopSpan===30);
 bus.setPassenger(true,{x:p.x,y:p.y+1.68,z:p.z,yaw:0});
 let moving=false;
 for(let i=0;i<3500;i++){
  step(bus,1);const st=bus.stats();if(st.speed>2)moving=true;
  if(moving&&bus.canExit())break;
 }
 assert(moving&&bus.canExit());
 bus.setPassenger(false);bus.enable(false);step(bus,1,p);
 assert(!bus.stats().enabled&&!bus.stats().visible);
 assert.deepEqual(bus.serviceState(),{requested:false,atStop:false,held:false});
 // A subsequent request is available even when the prior ride ended in a hold.
 assert(bus.requestStop(p,{activate:true}));step(bus,1,p);assert(bus.canBoard(p));
 bus.dispose();assert(!bus.requestStop(p,{activate:true}));
});

test('an unboarded one-shot shuttle request expires without overriding Living Campus off and can be requested again',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0,lite:true}),p={x:-78.8,y:0,z:72.15};
 bus.enable(false);assert(bus.requestStop(p,{activate:true}));
 for(let i=0;i<800&&!bus.canBoard(p);i++)step(bus,1,p);
 assert(bus.canBoard(p));assert.equal(bus.stats().stopSpan,30);
 const hold=bus.stats().dwell;
 for(let i=0;i<Math.floor((hold-1)/.04);i++)step(bus,1,p);
 assert(bus.stats().enabled,'keep the full requested boarding hold');
 for(let i=0;i<80;i++)step(bus,1,p);
 assert(!bus.stats().enabled&&!bus.stats().visible,'an unboarded temporary shuttle should return to dormancy');
 assert.deepEqual(bus.serviceState(),{requested:false,atStop:false,held:false});
 assert(bus.requestStop(p,{activate:true}));
 for(let i=0;i<80&&!bus.canBoard(p);i++)step(bus,1,p);
 assert(bus.canBoard(p),'re-request at the parked platform reopens the door');
 // Enabling ordinary Living Campus explicitly releases the one-shot lifetime.
 bus.enable(true);
 for(let i=0;i<900;i++)step(bus,1,p);
 assert(bus.stats().enabled&&bus.stats().visible,'ordinary campus life remains active');
 bus.dispose();
});
