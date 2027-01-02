import {Mesh,Group,Vector3,MathUtils} from 'three';
import {handSockets} from './characterAdapter.mjs';
import {kitModel} from './kitModel.mjs';
import {stepDrink} from './drink.mjs';

const down=new Vector3(0,-1,0),axis=new Vector3(1,0,0),upAxis=new Vector3(0,1,0),dir=new Vector3();
function span(mesh,a,b){
 mesh.position.copy(a);
 dir.subVectors(b,a);
 mesh.scale.y=dir.length();
 mesh.quaternion.setFromUnitVectors(down,dir.normalize());
}

// Gait is driven by actual displacement after collision. Idle damps even at a blocked wall.
export function createGait(){
 let phase=0,weight=0,run=0,bob=0,roll=0;
 return {
  step(dt,travel,stride,running,crouch,reduce){
   if(travel>.6||dt<=0)travel=0;
   const k=1-Math.exp(-dt*15);
   const target=Math.min(1,travel/Math.max(.001,dt)/(crouch?1.2:2.5));
   weight+=(target-weight)*k;
   run+=((running?1:0)-run)*k;
   if(weight<.001)weight=0;
   phase=(phase+Math.PI*travel/stride)%(Math.PI*2);
   const amplitude=reduce?0:weight*(crouch?.008:.014+run*.009);
   bob=Math.sin(phase*2)*amplitude;roll=Math.cos(phase)*amplitude*.21;
  },
  get phase(){return phase;},get weight(){return weight;},get run(){return run;},
  get bob(){return bob;},get roll(){return roll;}
 };
}

function leg(model,side){
 const hip=new Vector3(),knee=new Vector3(),ankle=new Vector3();
 const sets=[true,false].map(short=>{
  const group=new Group(),thigh=model.thigh(short),shin=model.lower(short),shoe=model.shoe(short,side);
  group.add(thigh,shin,shoe);return {group,thigh,shin,shoe};
 });
 return {
  sets,
  update(outfit,height,crouch,stride,lift,sideStep){
   const index=outfit==='violator'?0:1;
   const {group,thigh,shin,shoe}=sets[index];
   group.visible=true;sets[1-index].group.visible=false;
   hip.set(side*(.12+.022*crouch),height,.31+.036*crouch);
   shoe.position.set(side*(.138+.038*crouch)+sideStep,lift+.012,-.122-.174*crouch-stride);
   shoe.rotation.set(-lift*.85,-side*.10,0);
   ankle.copy(shoe.position);ankle.y+=.095;
   // Soften the bend in view space as the eye lowers. Keep the patella
   // behind the toes in projection even at the bottom of the crouch.
   const dz=hip.z-ankle.z,dy=hip.y-ankle.y,d=Math.max(.12,Math.hypot(dz,dy));
   const bend=Math.sqrt(Math.max(.0004,.482*.482-d*d*.25));
   knee.lerpVectors(hip,ankle,.5);
   knee.z-=bend*dy/d*(1-.66*crouch);
   knee.y+=bend*dz/d*(1-.43*crouch);
   knee.x+=side*.014*crouch;
   span(thigh,hip,knee);span(shin,knee,ankle);
  }
 };
}

export function firstPerson(scene,state,reduced,brandUrl){
 const model=kitModel(brandUrl),root=new Group(),body=new Group(),gait=createGait();
 // Scale about the eye, preserving the projection while keeping the thin
 // soles in front of raised road surfaces, lane markings and kerbs.
 const viewScale=.88;
 root.scale.setScalar(viewScale);
 root.name='Local first person';root.visible=false;scene.add(root);root.add(body);
 const shirt=model.tee(),apron=model.tee(true),lanyard=model.card(true);
 body.add(apron);
 body.add(shirt,lanyard);
 const legs=[leg(model,-1),leg(model,1)];
 for(const leg of legs)for(const set of leg.sets)body.add(set.group);
 const bones=new Map(),hands=[-1,1].map(side=>{
  const wrist=new Group(),arm=model.arm(),open=model.hand(side,'open'),closed=model.hand(side,'grip');
  const runner=model.hand(side,'run');
  wrist.add(runner);
  wrist.add(open,closed);root.add(arm,wrist);
  bones.set(side===1?'righthand':'lefthand',wrist);
  return {side,wrist,arm,open,closed,runner,from:new Vector3(),rest:new Vector3(),grip:new Vector3(),blend:0};
 });
 const sockets=handSockets(bones),id=model.card(),tea=model.tea();
 const phoneGrip=model.hand(1,'phone');
 phoneGrip.visible=false;sockets.right.add(phoneGrip);
 let phone=null;
 const releaseDevice=state.on('foundDevice',item=>{phone=item?.group??null;});
 sockets.right.add(id);sockets.left.add(tea);
 const parcels=new Map();
 function equip(key){
  if(key!=='tea'&&!parcels.has(key)){
   const prop=model.parcel(key);
   prop.visible=false;parcels.set(key,prop);sockets.left.add(prop);
  }
  return key==='tea'?tea:parcels.get(key);
 }
 const supply=state.on('parcelMesh',request=>{
  const key=request.item;
  // Flight copies share the original geometry. Only this rig owns disposal.
  const prop=equip(key);
  const copy=prop.clone();copy.visible=true;
  if(key==='tea'){
   copy.children[1].visible=true;copy.children[1].scale.y=1;
   copy.children[1].position.y=copy.children[2].position.y=0;
  }
  if(key==='umbrella'){copy.children[0].visible=true;copy.children[1].visible=false;}
  if(key==='selipar')copy.children.forEach(shoe=>shoe.visible=true);
  request.mesh=copy;
 });
 const nozzle=state.on('prop:origin',request=>{
  const prop=request.item==='tea'?tea:parcels.get(request.item);
  if(!prop?.visible)return;
  const tip=request.item==='tea'?tea.tip:request.point.set(0,.015,-.21);
  prop.localToWorld(request.point.copy(tip));
 });
 const taste=state.on('teaFlavour',tea.flavour);
 id.position.set(-.065,.118,-.012);tea.position.set(.014,.071,-.044);
 lanyard.scale.setScalar(.55);
 const cardOffset=new Vector3(),mouth=new Vector3();
 const tipOffset=tea.tip.clone().add(tea.position).applyAxisAngle(new Vector3(0,0,1),-.09)
  .applyAxisAngle(upAxis,.19).applyAxisAngle(axis,-.035).negate();
 let raise=0,clock=0,forward=0,lateral=0;
 const equipped=[null,null];
 function update(dt,camera,eye,dx,dz,active){
  const reduce=state.scene.reduceMotion??reduced;
  root.visible=active&&!state.scene.phoneCamera&&!state.scene.cameraPending;
  const sip=stepDrink(state,dt,active,tea);
  if(!active)return;
  root.position.copy(camera.position);root.position.y-=(eye+gait.bob)*viewScale;
  const {outfit,held:requested,showing}=state.player;
  const wanted=state.scene.phone?null:requested;
  if(wanted&&wanted!=='id')equip(wanted);
  for(let i=0;i<2;i++){
   const h=hands[i],next=i?(state.player.borrowed&&!state.scene.phone?'phone':wanted==='id'?'id':null):wanted==='id'?null:wanted;
   if(reduce||h.blend<=0||!equipped[i])equipped[i]=next;
   const lifting=next&&equipped[i]===next;
   h.blend=reduce?Number(!!lifting):MathUtils.clamp(h.blend+dt*(lifting?3.3:-4.8),0,1);
  }
  const held=equipped[0];
  for(const [name,prop] of parcels){
   prop.visible=name===held;
   if(prop.visible&&prop.open)prop.open(showing,dt,reduce);
   if(prop.visible&&name==='selipar')prop.children[1].visible=state.player.slippers!==1;
  }
  const yaw=camera.rotation.y,pitch=camera.rotation.x;
  root.rotation.y=yaw;
  const crouch=MathUtils.clamp((1.68-eye)/.56,0,1);
  const portrait=MathUtils.clamp((1-camera.aspect)*1.8,0,1);
  const hip=.925-.443*crouch+gait.bob*.6;
  const k=1-Math.exp(-dt*14),dist=Math.hypot(dx,dz);
  const scale=dist>.0001&&dist<.6?1/dist:0;
  forward+=((-Math.sin(yaw)*dx-Math.cos(yaw)*dz)*scale-forward)*k;
  lateral+=((Math.cos(yaw)*dx-Math.sin(yaw)*dz)*scale-lateral)*k;
  clock+=dt;
  const swing=Math.sin(gait.phase)*gait.weight;
  body.visible=pitch<-.34;
  if(body.visible){
   const tee=state.player.apron?apron:shirt;
   apron.visible=tee===apron;shirt.visible=!apron.visible;
   // The rig faces -Z, so +Z moves the pelvis away from the lens.
   body.position.z=.048*crouch;
   tee.position.set(0,hip,.343-.061*crouch+.04*portrait);
   tee.rotation.x=.15;
   tee.scale.y=1-.19*crouch;
   lanyard.visible=outfit==='compliant'&&equipped[1]!=='id';
   lanyard.position.set(0,hip+.19-.023*crouch,tee.position.z-.173-.033*crouch);
   lanyard.rotation.set(-.29,Math.PI,swing*.035,'YXZ');
   for(let i=0;i<2;i++){
    const side=i?1:-1;
    const lift=Math.max(0,side*Math.cos(gait.phase))*gait.weight*(.092+.045*gait.run);
    legs[i].update(outfit,hip,crouch,side*swing*forward*(.21+.06*gait.run)*(1-.46*crouch),lift,side*swing*lateral*.115);
   }
  }
  const tan=Math.tan(camera.fov*Math.PI/360),wide=Math.min(1,camera.aspect*tan/.72);
  raise+=((showing?1:0)-raise)*k;
  for(const h of hands){
   const {side,wrist,arm,open,closed,runner,from,rest,grip}=h;
   const right=side===1,borrowed=right&&equipped[1]==='phone';
   const t=MathUtils.smoothstep(h.blend,0,1);
   const present=borrowed?.54:right?raise:0,up=eye+gait.bob;
   const moving=reduce?0:swing;
   wrist.visible=arm.visible=t>0||(!state.scene.phone&&(pitch<-.5||gait.run>.2));
   if(!wrist.visible){(right?id:tea).visible=false;continue;}
   const heldScale=.49*(.8+wide*.2)*(1-.18*portrait);
   if(right){
    // Anchor the printed centre in screen space. Moving both the wrist and
    // card together avoids drifting across the reticle on portrait phones.
    const dist=borrowed?.49+.19*portrait:.54-.128*present+.15*portrait;
    const yaw=-.22-.31*present;
    id.rotation.y=yaw+.19;
    cardOffset.copy(borrowed&&phone?phone.position:id.position).applyAxisAngle(upAxis,-.19);
    grip.set(dist*tan*Math.min(camera.aspect,1.7)*(.58-.06*present),
     -dist*tan*(borrowed?.23-.01*portrait:.59-(.245+.09*portrait)*present)+moving*(borrowed?.015:.009),-dist).sub(cardOffset);
   }else{
    const dist=.59+.105*portrait;
    const down=held==='umbrella'?.48:.075;
    grip.set(-dist*tan*Math.min(camera.aspect,1.45)*.60,-dist*tan*down+moving*.009,-dist);
    tea.rotation.z=(reduce?0:Math.sin(clock*2.4)*.037+moving*.19)*(1-sip);
    if(sip&&!reduce){
     // Position the straw at the bottom centre of the camera even in portrait.
     const depth=.26;
     mouth.copy(tipOffset);
     mouth.y-=depth*tan*1.04;mouth.z-=depth;
     grip.lerp(mouth,sip);
    }
   }
   grip.multiplyScalar(heldScale).applyAxisAngle(axis,pitch);grip.y+=up;
   const pump=(reduce?0:gait.run)*MathUtils.smoothstep(pitch,-1.1,-.42);
   const drive=-moving*side;
   const reach=.447+.06*drive;
   const inward=Math.min(.246,reach*tan*camera.aspect*.69);
   rest.set(side*MathUtils.lerp(.292+.035*crouch,inward-.033*drive*wide,pump),
    MathUtils.lerp(hip+.039,up-reach*tan*(1.01-.34*drive),pump),
    MathUtils.lerp(.118-drive*.17,-reach,pump));
   const arc=Math.sin(t*Math.PI);
   wrist.position.lerpVectors(rest,grip,t);
   wrist.position.y-=arc*.22;
   wrist.position.x+=side*arc*.075;
   wrist.position.z-=arc*.135;
   const turn=MathUtils.smoothstep(t,0,.63);
   wrist.scale.setScalar(1+(heldScale-1)*turn);
   wrist.rotation.set((1-turn)*(Math.PI-.27-pump*2.93)+turn*(pitch-.035),-side*.19,side*(.09+arc*.16-moving*.055*(right?1:1-sip)),'XYZ');
   from.set(side*(.268+.032*t),up-.29+.08*t,.264-.24*t);
   span(arm,from,wrist.position);
   arm.scale.x=arm.scale.z=(.93-.44*t);
   runner.visible=t<.48&&pump>=.55;
   runner.rotation.set(.20+.12*drive,side*(.18+.07*drive),side*.19,'YXZ');
   if(right){
    phoneGrip.visible=borrowed&&!!phone;
    if(phoneGrip.visible){
     phoneGrip.position.copy(phone.position);phoneGrip.rotation.copy(phone.rotation);
    }
   }
   open.visible=t<.48&&!runner.visible&&!borrowed;
   closed.visible=!runner.visible&&!open.visible&&!borrowed;
   (right?id:tea).visible=t>0&&!borrowed&&(right?equipped[1]==='id':held==='tea');
   const socket=right?sockets.right:sockets.left;
   socket.visible=t>0;
   socket.scale.setScalar(MathUtils.smoothstep(t,.08,.46));
  }
 }
 return {gait,sockets,update,dispose(){
  supply();taste();releaseDevice();nozzle();root.removeFromParent();
  const resources=new Set();
  root.traverse(o=>{if(o instanceof Mesh){resources.add(o.geometry);resources.add(o.material);if(o.material.map)resources.add(o.material.map);}});
  resources.forEach(r=>r.dispose());
 }};
}
