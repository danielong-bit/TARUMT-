import {glance} from '../life-student-social.mjs';
import {CharacterAdapter} from './characterAdapter.mjs';
import {atGate} from './checkpoint.mjs';
import {lostPhones} from './lostPhones.mjs';
import {broom} from './streetProps.mjs';


const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const complaints=['Eh watch out lah!','Oi, blind ah?!','Walao, you doing this on purpose right?!'];
export function impact(n,range,sprint){
 if(range>.95)n.touching=false;
 if(n.touching||n.cool>0||range>.73||!sprint)return null;
 n.touching=true;n.cool=1.55;n.stumble=.8;
 return complaints[Math.min(2,n.hits++)];
}
export function bumpWindow(){
 const recent=new Map();
 return (id,time)=>{
  for(const [who,t] of recent)if(time-t>7)recent.delete(who);
  recent.set(id,time);
  if(recent.size<3)return false;
  recent.clear();return true;
 };
}
export function crowd({students,state,place,field,mover,world,audio,incident}){
 const people=[],player=state.player,chain=bumpWindow();
 let clock=0,awake=false;
 function say(n,text,key){
  const speaker=!n?'Student':n.job==='cleaner'?'Cleaner':n.name;
  state.emit('crowdLine',{speaker,text});
  audio.speak(key,n?.pos??students[0].actor.root.position);
 }
 function add(name,job,shirt,skin,scale,u,v,end,actor){
  const paired=!!actor;
  actor??=new CharacterAdapter({role:job==='cleaner'?'cleaner':'student',shirt,skin,hair:shirt%2?0x422822:0x181723});
  const root=actor.root;
  const shadow=paired?null:place(root,u,v,.32);
  if(!paired)root.scale.setScalar(scale);
  const pos=root.position;
  const n={actor,root,pos,shadow,name,job,hits:0,cool:0,stumble:0,elapsed:0,mode:'PATROL',
   route:[atGate(u,v),atGate(u,end)],leg:1,feet:{x:pos.x,y:pos.y-.089,z:pos.z,supportId:'ground'},
   pushX:0,pushZ:0,paired,stuck:0};
  n.id=people.length;
  n.role=job==='cleaner'?'cleaner':'student';
  n.react=kind=>{
   if(kind==='mop')actor.play('Sweep',true);
   else if(!n.stumble){n.stumble=.64;actor.play('Stumble');}
  };
  if(!paired)root.rotation.y=Math.atan2(n.route[1].x-pos.x,n.route[1].z-pos.z);
  people.push(n);return n;
 }
 // The two walking strips flank the vehicle arms. Keep the default spawn
 // approach clear so a straight run still reaches the dress-code checkpoint.
 add('Mei','scroll',0xc35283,0xedb188,.91,-7.84,10.75,7.65);
 add('Dan','scroll',0x5b62c3,0xaf6744,.98,7.9,8,10.9);
 // Independent handsets on the inner part of both pedestrian strips.
 add('Aina','scroll',0x278878,0xbc7850,.94,-7.78,-2.3,-7.6);
 add('Ravi','scroll',0xbe692e,0x97542f,1,7.7,-6.8,-1.8);
 add('Ash','walk',0x4799d0,0xb07553,1.01,-7.78,-8.8,3.35);
 add('Lin','walk',0xf8af35,0xe3a579,.95,7.7,3.2,-8.85);
 const cleaner=add('Cleaner','cleaner',0x0e6670,0xbb7754,.94,-10.2,9.3,3.85);
 cleaner.sweep=broom(cleaner.actor);
 for(const s of students){
  const n=add(['Kay','Jun','Lee'][s.i],'chat',0,0,1,0,0,0,s.actor);
  n.dayOnly=s.i===1;n.shadow=s.shadow;
  n.partner=s.i===2?atGate(s.side*6.4,10):students.find(t=>t.side===s.side&&t.i!==s.i).actor.root.position;
 }
 const devices=lostPhones({state,place,world,field,people,cleaner,say,audio,incident});
 function steer(n,goal,speed,dt,margin){
  const {feet,pos,root}=n,d=dist(pos,goal);
  const dx=goal.x-pos.x,dz=goal.z-pos.z,turn=Math.atan2(dx,dz)-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
  // Pivot before advancing on the return leg. Do not slide backwards on a U-turn.
  const patrol=n.mode==='PATROL';
  if(patrol)speed*=Math.max(0,Math.cos(turn))*Math.min(1,Math.sqrt(d/.42));
  const k=Math.min(Math.max(0,d-margin),dt*speed)/Math.max(d,.001);
  if(!k)return 0;
  mover.move(feet,dx*k,dz*k,dt);
  const moved=dist(pos,feet);
  pos.set(feet.x,feet.y+.089,feet.z);return moved/dt;
 }
 function patrol(n,dt){
  if(n.paired){steer(n,n.partner,0,dt,0);return 0;}
  const goal=n.route[n.leg];
  const rush=state.scene.machine==='rush'&&n.job!=='cleaner';
  const speed=steer(n,goal,({scroll:.54,walk:1.15,cleaner:.67})[n.job]*(rush?1.22:1),dt,0);
  n.stuck=speed<.03?n.stuck+dt:0;
  if(dist(n.pos,goal)<.08||n.stuck>.55){n.leg=1-n.leg;n.stuck=0;}
  return speed;
 }
 function move(n,dt,range,camera){
  const d=n.goal?dist(n.pos,n.goal):0;
  let motion,speed=0;
  if(n.stumble>0){
   n.stumble=Math.max(0,n.stumble-dt);
   if(!n.paired){
    mover.move(n.feet,n.pushX*dt*n.stumble,n.pushZ*dt*n.stumble,dt);
    n.pos.set(n.feet.x,n.feet.y+.089,n.feet.z);
   }
  }else if(n.recording){
   steer(n,player,0,dt,0);motion='Record';
  }else if(n.mode==='PATROL'&&n.cleanGoal){
   speed=steer(n,n.cleanGoal,1.72,dt,.52);
   motion=dist(n.pos,n.cleanGoal)<.78?'Sweep':null;
  }else if(n.mode==='PATROL'){
   speed=patrol(n,dt);
   motion=({scroll:'Scroll',cleaner:'Sweep',chat:'Chat'})[n.job];
  }else if(n.mode==='FOLLOW_BEGGING'){
   if(n.stepBack>0){
    n.stepBack-=dt;speed=steer(n,n.item.to,2,dt,0);
   }else{speed=steer(n,player,4.5,dt,1.58);motion=d<2.4?'Beg':null;}
  }else if(n.mode==='BIN'||n.mode==='FETCH'){
   if(n.mode==='BIN'&&d<.09){
    steer(n,n.look,0,dt,0);motion='Despair';
   }else speed=steer(n,n.goal,2.08,dt,n.mode==='BIN'?0:.68);
  }else if(n.mode==='LOST'){
   steer(n,n.goal,0,dt,0);motion='Despair';
  }
  if(n.shadow&&!n.paired){n.shadow.position.copy(n.pos);n.shadow.position.y+=.012;}
  // Collision, phone ownership and root position follow every simulation step.
  // Only sample the far skeleton less frequently.
  n.elapsed+=dt;
  if(n.mode==='PATROL'&&!n.stumble&&n.elapsed<(range>23?1/20:range>14?1/30:0))return;
  const a=n.actor;
  const gaze=glance(n,n.id,n.elapsed,n.pos,player,camera.position.y,mover.openSight,n.root.rotation.y,
   !state.scene.reduceMotion&&!n.stumble&&n.mode==='PATROL'&&n.job!=='scroll');
  if(motion&&a.animation.name!=='Grab')a.play(motion,true);
  else if(!motion&&a.animation.held)a.play('Idle');
  a.update(n.elapsed,speed,gaze);n.sweep?.(clock);n.elapsed=0;
 }
 function bump(n,d,camera){
  const line=impact(n,d,player.speed>3.92&&player.speed<6&&Math.abs(n.pos.y-player.y)<1.3);
  if(!line)return;
  n.pushX=(n.pos.x-player.x)/Math.max(d,.1)*.87;n.pushZ=(n.pos.z-player.z)/Math.max(d,.1)*.87;
  n.actor.play('Stumble');say(n,line,'bump'+Math.min(n.hits,3));
  devices.drop(n,camera);
  if(n!==cleaner&&chain(n,clock))incident('bumps',n.pos);
 }
 function tick(dt,camera,busy,recording){
  if(dt<=0)return;
  awake=true;clock+=dt;
  const enabled=!busy&&!state.scene.phone;
  for(const n of people){
   n.cool=Math.max(0,n.cool-dt);
   // Keep phone owners, both sides' recording witnesses and the cleaner
   // available so late-night deliveries and ongoing incidents still work.
   if(n.dayOnly||n.job==='walk'){
    const show=state.scene.machine!=='night';
    n.root.visible=show;
    if(n.shadow)n.shadow.visible=show;
    if(!show)continue;
   }
   if(n.paired&&(busy||recording===n.actor)){n.elapsed=0;continue;}
   const d=dist(player,n.pos);
   if(enabled&&n.mode!=='RETRIEVE')bump(n,d,camera);
   const resting=n.paired&&d>(n.resting?16:18)&&!n.stumble;
   n.actor.standby(resting);n.resting=resting;
   if(!resting)move(n,dt,d,camera);
  }
  devices.tick(dt,camera,enabled);
 }
 return {people,bins:devices.bins,tick,bindHand:devices.bindHand,get target(){return devices.target;},
  leave(){
   if(!awake)return;
   awake=false;devices.leave();
   for(const n of people)if(!n.paired){
    const a=n.route[0];mover.place(n.feet,a);n.pos.set(n.feet.x,n.feet.y+.089,n.feet.z);
    n.stumble=n.elapsed=0;
   }
  },
  dispose(){devices.dispose();for(const n of people)if(!n.paired)n.actor.dispose();}
 };
}
