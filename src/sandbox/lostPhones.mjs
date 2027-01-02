import {Ray,Vector3} from 'three';
import {binModel,smartphone,releaseProp} from './streetProps.mjs';
import {gateAngle} from '../gate-alignment.mjs';
import {sandboxEvents} from './contracts.mjs';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function lostPhones({state,place,world,field,people,cleaner,say,audio,incident}){
 let held,hand,choice,job,clock=0;
 const bins=[[-9.5,7.45],[9.55,6.4],[-9.7,-5]].map(([u,v])=>{
  const bin=binModel();place(bin,u,v,.39);bin.rotation.y=gateAngle+(u<0?.5:-.5);return bin;
 });
 const phones=people.filter(n=>n.job==='scroll').map(owner=>{
  const item={...smartphone(owner.name,state.scene.hour),owner,from:new Vector3(),to:new Vector3(),at:0};
  world.add(item.ring);owner.item=item;reset(item);return item;
 });
 const ray=new Ray(),point=new Vector3(),player=state.player;
 const pickup={id:'pickup',label:'Pick up phone'},back={id:'return',label:'Return phone'};
 const toss={id:'toss',label:'Toss in bin'};
 const off=state.on('interact',act);
 function carry(on){
  player.borrowed=on;
  state.emit('foundDevice',on?held:null);
  if(on){player.held=null;player.showing=false;}
  state.emit('phoneSync');
 }
 function reset(item){
  const {owner,group,ring}=item;
  owner.actor.sockets.right.add(group);group.position.set(0,-.035,.005);
  group.rotation.set(.2,0,0);group.scale.setScalar(1);ring.visible=false;
  item.mode='OWNED';owner.mode='PATROL';item.warned=false;item.bin=null;owner.goal=null;owner.stepBack=0;
  if(held===item){held=null;carry(false);}
  if(job===item){job=null;cleaner.mode='PATROL';cleaner.goal=null;}
 }
 function drop(n,camera){
  const item=n.item;
  if(!item||item.mode!=='OWNED')return;
  const {group,from,to}=item;
  group.getWorldPosition(from);world.add(group);group.position.copy(from);
  const yaw=camera.rotation.y;
  // Recoil across the path, leaving a clear line of sight to the phone.
  const side=Math.cos(yaw-gateAngle)*(n===phones[1]?.owner?-1:1);
  const away=Math.sign(side)||1;
  n.pushX+=Math.cos(yaw)*away*3.1;
  n.pushZ-=Math.sin(yaw)*away*3.1;
  to.set(n.pos.x-Math.sin(yaw)*1.75,0,n.pos.z-Math.cos(yaw)*1.75);
  to.y=(field.at(to.x,to.z).find(s=>s.id==='ground')?.y??player.y)+.15;
  item.mode='FALL';item.at=clock;n.mode='LOST';n.goal=to;item.buzz=0;
  group.scale.setScalar(1.18);
  item.app.draw(state.scene.hour);item.screen.map.needsUpdate=true;
  say(n,'Aiyo! My phone!','drop');
 }
 function act(id){
  if(!choice||choice.action.id!==id||state.scene.phone)return;
  const {item,bin}=choice;choice=null;
  const {owner,group,ring}=item;
  if(id==='pickup'&&item.mode==='GROUND'&&!held&&hand){
   if(job===item){job=null;cleaner.mode='PATROL';cleaner.goal=null;}
   held=item;carry(true);item.at=clock;item.buzz=clock+2.8;
   item.mode=owner.mode='FOLLOW_BEGGING';owner.goal=player;item.plead=clock+4.5;
   if(dist(owner.pos,player)<1.44)owner.stepBack=.82;
   ring.visible=false;hand.add(group);group.position.set(-.083,.115,-.029);
   group.scale.setScalar(1.04);group.rotation.set(.075,-.05,.08);
   say(owner,'Bro give back lah, I need to scan attendance!','beg');
  }else if(id==='return'&&held===item){
   reset(item);owner.cool=2;owner.actor.play('Grab');
   say(owner,'Thanks lah! Next time slow down, can?','thanks');
  }else if(id==='toss'&&held===item){
   group.getWorldPosition(item.from);world.add(group);group.position.copy(item.from);
   item.to.copy(bin.position);item.to.y+=.74;item.bin=bin;item.at=clock;
   item.mode='TOSS';owner.mode='BIN';
   const angle=Math.atan2(player.x-bin.position.x,player.z-bin.position.z)+1.46;
   owner.goal=bin.position.clone();owner.goal.x+=.72*Math.sin(angle);owner.goal.z+=.72*Math.cos(angle);
   owner.look=bin.position;held=null;carry(false);
  }
 }
 function select(camera,enabled){
  choice=null;
  if(!enabled||state.scene.phone)return;
  ray.origin.copy(camera.position);ray.direction.set(0,0,-1).applyQuaternion(camera.quaternion);
  if(held){
   const n=held.owner;
   point.copy(n.pos);point.y+=1.18;
   const ownerDistance=dist(player,n.pos);
   const aim=ray.direction.dot(point.sub(ray.origin).normalize());
   if(ownerDistance<3.4&&aim>.925)choice={action:back,item:held};
   for(const bin of bins){
    const d=dist(player,bin.position);
    if(d<4.3&&!held.warned){
     held.warned=true;say(null,'Eh faster grab him, he going to throw inside bin!','warnBin');
    }
    if(d>3.35)continue;
    point.copy(bin.position);point.y+=.8;
    const alignment=ray.direction.dot(point.sub(ray.origin).normalize());
    if(choice&&alignment<aim)continue;
    if(d<1.3||alignment>.48)choice={action:toss,item:held,bin};
   }
  }else for(const item of phones){
   if(item.mode==='GROUND'&&dist(player,item.to)<3.7&&ray.distanceToPoint(item.to)<.37){
    choice={action:pickup,item};break;
   }
  }
 }
 function tick(dt,camera,enabled){
  clock+=dt;
  for(const item of phones){
   const {mode,group,owner,ring,to,from}=item;
   if(mode==='OWNED')continue;
   const t=clock-item.at;
   if(mode==='FALL'||mode==='TOSS'){
    const throwing=mode==='TOSS',f=Math.min(1,t/(throwing?.82:.55));
    group.position.lerpVectors(from,to,f);
    group.position.y+=Math.sin(f*Math.PI)*(throwing?.54:.32);
    group.rotation.set(-Math.PI*.5*f,0,Math.PI*2*f+.28);
    if(throwing&&f>.48&&item.bin){
     state.emit(sandboxEvents.bin);
     incident('bin',item.bin.position);item.bin=null;
    }
    if(f===1){
     item.mode=throwing?'BIN':'GROUND';item.at=clock;
     if(throwing)say(owner,'My phone... my assignment inside...','sad');
     else{ring.visible=true;ring.position.copy(to);ring.position.y-=.006;}
    }
   }else if(mode==='GROUND'||mode==='FOLLOW_BEGGING'){
    const nearby=dist(player,group.position)<9;
    if(clock>item.buzz){
     if(mode!=='GROUND'||nearby)audio.buzz();
     item.buzz=clock+3.5;
    }
    const shake=item.buzz-clock>3.22?.055*Math.sin(clock*82):0;
    if(mode==='GROUND'){
     group.rotation.z=.28+shake;ring.scale.setScalar(1.3+.25*Math.sin(5*clock));
     ring.material.opacity=.68+.3*Math.sin(clock*5);
     if(!job&&t>10&&dist(player,to)>2.25){
      job=item;cleaner.goal=to;cleaner.mode='FETCH';
     }
     if(job===item&&dist(cleaner.pos,to)<.84){
      cleaner.mode='RETRIEVE';cleaner.actor.play('Retrieve');
      item.mode='CLEAN';item.at=clock;
     }
    }else{
     group.rotation.z=.16+shake;
     if(clock>=item.plead&&dist(player,owner.pos)<5){
      say(owner,'Eh don’t throw ah!','plead');item.plead=clock+6;
     }
    }
   }else if(mode==='CLEAN'){
    if(t>.52&&ring.visible){
     ring.visible=false;cleaner.actor.sockets.right.add(group);
     group.position.set(0,-.04,.03);group.rotation.set(0,0,0);
     say(cleaner,'Aiya, every day people drop phone here...','sweep');
    }
    if(t>3.1)reset(item);
   }else if(mode==='BIN'&&t>9)reset(item);
  }
  select(camera,enabled);
 }
 return {bins,tick,drop,bindHand:socket=>{hand=socket;},get target(){return choice?.action;},
  leave(){choice=null;for(const item of phones)if(item.mode!=='OWNED')reset(item);},
  dispose(){
   off();for(const item of phones){releaseProp(item.group);releaseProp(item.ring);}
   bins.forEach(releaseProp);
  }};
}
