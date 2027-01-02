import {witnessFlash} from './witnessFlash.mjs';
import {expansion} from './expansion.mjs';
import {BoxGeometry,Mesh,MeshStandardMaterial,Vector3} from 'three';
import {CharacterAdapter} from './characterAdapter.mjs';
import {checkpoint,warning} from './checkpoint.mjs';
import {escort} from './escort.mjs';
import {witnessCamera} from './witness.mjs';
import {campusAudio} from './voices.mjs';
import {sandboxEvents} from './contracts.mjs';
import {installPhone} from './phone.mjs';
import {installGallery} from './gallery.mjs';
import {installDelivery} from './delivery.mjs';
import {inbox} from './phoneSystem.mjs';
import {crowd} from './crowd.mjs';
import {crowdCapture} from './crowdCapture.mjs';


export function installChaos(state,guard,place,field,{renderer,scene,camera:viewCamera,mirror,mover,lock,restore,volume,direct,player:feet,mobile}){
 const hud=document.getElementById('sandbox-hud'),player=state.player;
 const skip=document.createElement('button');skip.id='sb-skip';skip.hidden=true;
 skip.textContent='Skip  ›';hud.append(skip);
 const alarm=document.createElement('div');alarm.id='sb-alarm';alarm.hidden=true;
 alarm.innerHTML='<b>!</b><span></span>';hud.append(alarm);
 let previous='';
 const messages=inbox(state),gallery=installGallery(state,scene,viewCamera,renderer);
 const delivery=installDelivery(state,scene,viewCamera);
 const audio=campusAudio(volume,undefined,state),phone=installPhone(state,lock,audio,{gallery,delivery,messages});
 const avatar=new CharacterAdapter({role:'violator'});
 const contact=place(avatar.root,0,0,.34);
 contact.visible=avatar.root.visible=false;
 function seatShadow(){
  contact.visible=avatar.root.visible;
  contact.position.copy(avatar.root.position);
  contact.position.y=guard.root.position.y+.014;
 }
 const cut=escort(guard,avatar,field);
 const students=[-1,1].flatMap(side=>[0,1,2].map(i=>{
  const actor=new CharacterAdapter({role:'student',shirt:[0x329b88,0xed9a51,0x7166aa][i],
   skin:i?0x94583d:0xe2ac79,hair:i?0x171518:0x502726});
  actor.root.scale.setScalar(i?.91:.97);
  const shadow=place(actor.root,side*[7.54,8.33,10.42][i],[5.5,6.58,12.52][i],.31);
  actor.root.rotation.y+=side*-.92;
  const idle=actor.root.rotation.y;
  let device;
  if(i!==1){
   device=new Mesh(new BoxGeometry(.092,.17,.026),new MeshStandardMaterial({color:0x28324b}));
   device.position.y=-.037;device.rotation.x=2.55;actor.sockets.right.add(device);
  }
  actor.standby(true);
  return {actor,side,idle,i,shadow,device};
 }));
 const world=guard.root.parent;
 const observers=students.filter(s=>s.i!==1).map(s=>s.actor.root);
 const flash=witnessFlash(students,state.scene);
 const photo=witnessCamera(renderer,scene,mirror,{direct,mover,observers,onShot:flash.fire});
 const reporter=crowdCapture({state,students,scene,world,photo,phone,audio,mover});
 const community=crowd({students,state,place,field,mover,world,audio,incident:reporter.start});
 const campus=expansion({state,scene,camera:viewCamera,renderer,field,mover,hud,lock,restore,avatar,
  audio,guard,community,students,photo,phone,player:feet,mobile});
 const position=guard.root.position,home=position.clone(),returned=new Vector3();
 let camera,p,skipNow=false,record=false,pending=false,photoTask,pointed=false;
 let witness,exitAge=0,incident=0,deadline;
 function say(speaker,text,duration,key,from=position){
  if(key)state.emit(sandboxEvents.voice,{key,speaker,text,duration,position:from,priority:true});
  else state.emit('subtitle',{speaker,text,duration,priority:true});
 }
 const machine=checkpoint(state,mover,position,{
  phase(next,side){
   hud.dataset.phase=next;
   alarm.hidden=next!=='WARN'&&next!=='CHASE';
   if(next==='WARN'){
    reporter.cancelPortrait();phone.close();phone.hideIsland();guard.play('Whistle');audio.whistle();
    witness=students.find(s=>s.side===side&&!s.i).actor;
    pointed=false;
    say('Security',warning(player.offenseCount),1.35,['warn','repeat','dsa'][Math.min(2,player.offenseCount)]);
   }
   if(next==='CHASE')guard.play('Sprint');
   if(next==='DRAG_OUT'){
    phone.close();lock();skip.hidden=false;skipNow=false;incident=player.offenseCount;
    photoTask=null;record=false;pending=false;
    cut.begin(p,camera,side);
    // Independent of the simulation delta cap, RAF delivery and JPEG readback.
    deadline=setTimeout(()=>{if(machine.phase==='DRAG_OUT')finish();},3900);
    say('Student','Eh record first, upload TAR UMT Confessions!',2.35,'record',witness.root.position);
    state.emit(sandboxEvents.voice,{key:['drag','drag2','drag3'][Math.min(2,incident-1)],position,channel:'crowdLine'});
    audio.speak('laugh',students.find(s=>s.side===side&&s.i).actor.root.position);
   }
   if(next==='RELEASE'){
    clearTimeout(deadline);pending=false;
    guard.play('Idle');exitAge=0;returned.copy(position);
    skip.hidden=true;contact.visible=avatar.root.visible=false;
   }
   if(next==='PATROL'){
    guard.play('Idle');skip.hidden=true;contact.visible=avatar.root.visible=false;pending=false;
   }
  },
  approve(){guard.play('Point');say('Security','ID ready, kasut okay. Masuk lah!',2.1,'approve');},
  shout(){say('Security',null,1.6,['chase','chase2','chase3'][Math.min(2,player.offenseCount)]);},
  escaped(){say('Security','Next time wear shoes, ah!',1.8);}
 });
 function studentsTick(dt){
  const busy=machine.phase!=='PATROL'&&machine.phase!=='RELEASE';
  if(!busy)return;
  for(const {actor,idle,i} of students){
   const obj=actor.root;
   actor.standby(false);

   const aim=machine.phase==='DRAG_OUT'?avatar.root.position:p;
   const angle=busy?Math.atan2(aim.x-obj.position.x,aim.z-obj.position.z):idle;
   obj.rotation.y+=Math.atan2(Math.sin(angle-obj.rotation.y),Math.cos(angle-obj.rotation.y))*(1-Math.exp(-8*dt));
   if(busy){
    if(!i||i===2&&machine.phase==='DRAG_OUT')actor.play('Record',true);
    else if(!pointed)actor.play('Point');
    else if(machine.phase==='DRAG_OUT')actor.play('Laugh',true);
   }else if(actor.animation.held)actor.play('Idle');
   if(busy||actor.animation.name!=='Idle'||actor.animation.current.time<.2)actor.update(dt);
  }
  if(busy)pointed=true;
 }
 function capture(){
  if(!pending){reporter.capture(camera);return;}
  pending=false;
  photoTask=photo.snap(witness.root,avatar.root,guard.root).catch(()=>null);
 }
 function finish(){
  const count=incident;
  const notice=photoTask;
  machine.release(p);restore();
  if(count===1)say('Tip','Phone → Wardrobe · Change to long pants to enter.',3.8);
  else say('Security','Outside first. Change and come back!',1.7);
  phone.receive({count,photo:notice});
 }
 function gateTick(dt,person,eye,active,nearby){
  p=person;camera=eye;audio.tick(camera);flash.tick(dt);
  delivery.tick(dt);messages.tick(dt);
  if(!active){
   reporter.cancelPortrait();phone.close();
   if(machine.phase!=='DRAG_OUT'&&(state.scene.era!==2026||!nearby))machine.reset();
   return;
  }
  if((!nearby||state.scene.machine==='night'||state.scene.activity)&&machine.phase==='PATROL'){machine.reset();community.leave();reporter.reset();return;}
  const oldX=position.x,oldZ=position.z;
  machine.step(dt,p);
  const phase=machine.phase;
  if(!alarm.hidden){
   const message=phase==='WARN'?'Dress code · Gate 1':'Guard chasing · '+Math.ceil(Math.hypot(p.x-position.x,p.z-position.z))+' m';
   if(previous!==message)alarm.lastElementChild.textContent=previous=message;
  }
  if(phase==='DRAG_OUT'){
   if(skipNow&&!record){
    // Even an immediate skip must render a real pose, never a placeholder.
    cut.pose(1.06);avatar.root.visible=true;avatar.update(.2);guard.update(.2);cut.attach();seatShadow();pending=record=true;capture();
   }
   guard.update(dt);
   const done=cut.step(dt,camera,skipNow);
   seatShadow();
   if(!done&&!record&&cut.time>=1.04)pending=record=true;
   if(done)finish();
  }else if(phase==='RELEASE'){
   exitAge+=dt;
   const f=Math.min(1,exitAge/.88);
   position.lerpVectors(returned,home,f*f*(3-2*f));
   const turn=Math.atan2(home.x-returned.x,home.z-returned.z)-guard.root.rotation.y;
   guard.root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-10*dt));
  }else if(phase!=='PATROL'){
   const angle=phase==='CHASE'&&(position.x!==oldX||position.z!==oldZ)?
    Math.atan2(position.x-oldX,position.z-oldZ):Math.atan2(p.x-position.x,p.z-position.z);
   const d=angle-guard.root.rotation.y;
   guard.root.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-12*dt));
  }
  reporter.step(dt,camera,phase==='PATROL'&&!state.scene.phone);
  community.tick(dt,eye,phase!=='PATROL',reporter.recorder);
  studentsTick(dt);
 }
 function tick(dt,person,eye,active,nearby){
  gateTick(dt,person,eye,active,nearby);
  if(state.scene.phone)phone.motion(dt,eye);
  campus.tick(dt,active);
 }
 skip.onclick=()=>{skipNow=true;};
 function input(e){
  if(state.scene.phone){
   if(e.code!=='Escape'&&e.code!=='Tab'&&e.target?.closest?.('textarea,input:not([type=range]),[contenteditable]'))return;
   if(['Escape','Tab','KeyP'].includes(e.code)){
    if(!e.repeat)phone.close();
   }else if(['KeyW','KeyA','KeyS','KeyD','KeyC','ShiftLeft','ShiftRight','Enter','Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))return;
  }else if(e.code==='KeyP'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&state.scene.walking&&machine.phase==='PATROL'&&
   !hud.hidden&&!state.scene.activity&&!document.querySelector('dialog[open]')&&!e.target?.closest?.('input,textarea,[contenteditable]')){
   if(!e.repeat)state.emit('phone');
  }else if(machine.phase==='DRAG_OUT'){
   if(['Escape','Space','Enter'].includes(e.code)&&!e.repeat)skipNow=true;
  }else return;
  e.preventDefault();e.stopImmediatePropagation();
 }
 window.addEventListener('keydown',input,true);
 return {tick,capture,audio,open:campus.open,bindHand:community.bindHand,get target(){return community.target??campus.target;},
  gallery,get escortSide(){return machine.phase==='DRAG_OUT'?machine.side:0;},
  get motionLocked(){return state.mode==='CUTSCENE'||machine.phase==='DRAG_OUT';},
  get locked(){return !!state.scene.phone||this.motionLocked;},
  get phase(){return machine.phase;},
  dispose(){
   clearTimeout(deadline);window.removeEventListener('keydown',input,true);skip.remove();alarm.remove();
   campus.dispose();flash.dispose();community.dispose();reporter.dispose();
   gallery.dispose();delivery.dispose();messages.dispose();
   for(const {actor} of students)actor.dispose();
   avatar.dispose();phone.dispose();audio.dispose();photo.dispose();
  }
 };
}
