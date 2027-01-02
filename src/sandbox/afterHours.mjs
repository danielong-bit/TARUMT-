import {ConeGeometry,Group,MeshBasicMaterial,SphereGeometry,Vector3} from 'three';
import {CharacterAdapter} from './characterAdapter.mjs';
import {phoneAnomalyEvents as phone,sandboxEvents as events} from './contracts.mjs';
import {discard,near,solid} from './atmosphereArt.mjs';
import {patrolStations,patrol} from './nightPatrol.mjs';
import {nightScenery} from './nightScenery.mjs';

export function nightSignal(step,kids){
 if(kids)return 'Campus walk · '+step+' steps. Find the five blue logbooks.';
 return 'You walked '+step+' steps; the one behind you walked '+Math.max(0,step-2);
}
export function brokenRule({kids,done,phase,speed,trees,dark,lift,pool,lookingBack}){
 if(kids||done>=5||phase!=='PATROL')return '';
 if(dark)return 'Stand in the lit area.';
 if(lift)return 'The lift was not called.';
 if(trees&&speed>4)return 'Too fast. It heard you.';
 if(pool&&lookingBack)return 'You looked back.';
 return '';
}

function hunter(ctx){
 const {world,mover,actors,state,player,camera}=ctx;
 const actor=new CharacterAdapter({role:'night_entity',shirt:0x060916,skin:0x131023,hair:0x02020d});
 const root=actor.root;
 world.add(root);root.visible=false;root.name='Night patrol · the other signature';
 const head=new Group();
 const mask=new MeshBasicMaterial({color:0x171129});
 solid(head,new SphereGeometry(.214,9,6),mask,0,0,0);
 const beak=solid(head,new ConeGeometry(.107,.37,6),new MeshBasicMaterial({color:0x9a835b}),0,-.025,.29);
 beak.rotation.x=Math.PI*.52;
 for(const s of [-1,1])solid(head,new SphereGeometry(.034,6,5),new MeshBasicMaterial({color:0xffbc55}),s*.099,.051,.18);
 head.position.y=1.68;root.add(head);root.scale.set(.92,1.15,.92);
 const feet={x:0,y:0,z:0,bodyHeight:1.85},dir=new Vector3();
 let remaining=0,stun=0;
 function hide(){root.visible=false;remaining=stun=0;actors.delete(record);}
 const record={actor,root,role:'night_entity',react(){
  if(!root.visible)return;
  actor.play('Stumble');stun=2.8;remaining=Math.min(remaining,3.45);
  state.emit('crowdLine',{speaker:'Night patrol',text:'It stopped. Keep moving.'});
 }};
 function begin(){
  if(remaining>0||state.scene.kids)return;
  camera.getWorldDirection(dir);
  const angle=Math.atan2(dir.x,dir.z);
  for(const offset of [.7,-.7,1.4,-1.4,2.3,3.14]){
   const x=player.x+Math.sin(angle+offset)*6,z=player.z+Math.cos(angle+offset)*6;
   if(!mover.place(feet,{x,z,id:player.supportId}))continue;
   root.position.copy(feet);root.visible=true;remaining=11;actors.add(record);
   state.emit(events.voice,{key:'whisper',position:root.position,speaker:'01:23',text:'Why did you sign twice?'});
   break;
  }
 }
 function tick(dt){
  if(!root.visible)return;
  remaining-=dt;stun=Math.max(0,stun-dt);
  const p=root.position,dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);
  if(state.scene.kids||remaining<=0||d>21||state.scene.phase!=='PATROL'){hide();return;}
  root.rotation.y=Math.atan2(dx,dz);
  if(d<1.15&&!stun&&Math.abs(player.y-p.y)<1.3){
   state.emit(phone.island,'Patrol lost · Lights off');
   state.emit(phone.flashlight,false);hide();return;
  }
  const k=stun||d<.001?0:Math.min(dt*2.62/d,1);
  if(k)mover.move(feet,dx*k,dz*k,dt);
  const speed=p.distanceTo(feet)/Math.max(dt,.001);
  p.copy(feet);actor.update(dt,speed);
 }
 return {begin,tick,hide,dispose(){hide();discard(head);actor.dispose();}};
}

export function afterHours(ctx){
 const {state,player,camera,point}=ctx,done=new Set();
 const send=(key,value)=>state.emit(phone[key],value);
 const say=text=>state.emit('subtitle',{speaker:'Night patrol',text,duration:3});
 const forest=point('rimba'),pool=point('pool'),dir=new Vector3(),liftAt=point('h'),hall=point('dtar');
 const stalker=hunter(ctx),books=patrolStations(ctx,sign),props=nightScenery(ctx);
 let t=0,last=0,cool=0,next=0,steps=0,signal=0,active=false,ghost=false;
 function sign(i){
  if(!active||done.has(i))return;
  if(!state.scene.flashlight&&!state.scene.kids){
   say('Torch required. It saw you in the dark.');stalker.begin();return;
  }
  done.add(i);
  if(done.size===patrol.length)state.emit(events.survived);
  const nextBook=patrol.find((row,index)=>!done.has(index));
  say('Signed '+done.size+'/5 · '+(nextBook?'Next: '+nextBook[1]:'Shift complete. You can go home.'));
  if(!nextBook){
   stalker.hide();send('reset');send('ghost',false);ghost=false;
   state.emit(events.sfx,{key:'drone',active:false});
  }
 }
 function tick(dt,enabled){
  const on=enabled&&state.scene.machine==='night';
  const {kids,phase,phone:open}=state.scene;
  if(on!==active){
   active=on;
   if(!on){
    send('reset');send('ghost',false);ghost=false;stalker.hide();
    books.tick(false,t,done);props.tick(false,dt);
   }else{
    next=t+3;
    say('Night patrol · '+done.size+'/5 · Bring a torch to Gate 1 or the Library.');
   }
  }
  if(!on){
   if(state.scene.machine!=='night'){done.clear();t=steps=signal=cool=0;}
   if(last){state.emit(events.sfx,{key:'drone',active:false});last=0;}
   return;
  }
  const drone=!kids&&done.size<5;
  if(drone!==!!last){state.emit(events.sfx,{key:'drone',active:drone});last=Number(drone);}
  t+=dt;cool-=dt;
  steps+=Math.min(5,state.player.speed)*dt/.75;
  const dark=books.tick(true,t,done),lift=props.tick(true,dt);
  const trees=near(player,forest,14),water=near(player,pool,11);
  const silhouette=drone&&(near(player,liftAt,14)||near(player,hall,14)||t%29<14);
  if(silhouette!==ghost){ghost=silhouette;send('ghost',ghost);}
  if(t>=next&&done.size<5){
   switch(signal++%4){
    case 0:send('island',kids?'Face ID: Ready':'Face ID: 2 faces detected');break;
    case 1:send('message',kids?'Remember to sign the logbooks!':'Why are you still at TAR UMT?');break;
    case 2:send('steps',nightSignal(Math.floor(steps),kids));break;
    case 3:send('shuttle',kids?'T250 is resting.':'The one behind you is looking too.');break;
   }
   next=t+7+Math.random()*4;
  }
  if(open||state.scene.activity)return;
  camera.getWorldDirection(dir);
  const rule=brokenRule({kids,phase,done:done.size,speed:state.player.speed,trees,dark,lift,pool:water,
   lookingBack:dir.x*(pool.x-player.x)+dir.z*(pool.z-player.z)>1});
  if(rule&&cool<=0){cool=16;say(rule);stalker.begin();}
  stalker.tick(dt);
 }
 return {tick,dispose(){
  tick(0,false);stalker.dispose();books.dispose();props.dispose();
 }};
}
