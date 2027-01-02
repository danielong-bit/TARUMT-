import {gateAngle,gateCenter,gatePoint} from '../gate-alignment.mjs';
const c=Math.cos(gateAngle),s=Math.sin(gateAngle);
export const gateU=p=>(p.x-gateCenter[0])*c-(p.z-gateCenter[1])*s;
export const gateV=p=>(p.x-gateCenter[0])*s+(p.z-gateCenter[1])*c;
export function atGate(u,v){
 const [x,z]=gatePoint(gateCenter[0]+u,gateCenter[1]+v);
 return {x,z,id:'ground'};
}
export function crosses(prev,p){
 const v=gateV(p);
 return prev>0&&v<=0&&prev-v<1.5&&Math.abs(gateU(p))<9.3&&Math.abs(p.y)<3;
}
export function warning(count){
 return ['Eh boy! Pakai selipar datang college ah?','Long pants susah sangat ke?',
  'Again you ah? Follow me to DSA!'][Math.min(count,2)];
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function visible(a,b,mover){
 const n=Math.max(2,Math.ceil(distance(a,b)/.65));
 for(let i=1;i<n;i++){
  const t=i/n;
  if(!mover.openSight(a.x+(b.x-a.x)*t,a.y+1.25,a.z+(b.z-a.z)*t,.25))return false;
 }
 return Math.abs(a.y-b.y)<1.5;
}

// Gate coordinates use +v toward the street. Route around the booth on the
// entry side, then use the same swept wall sliding as the walking controller.
export function checkpoint(state,mover,guard,events){
 const home=guard.clone(),feet={...home,supportId:'ground',bodyHeight:1.76};
 let phase='PATROL',age=0,prev=NaN,side=-1,lost=0,cooldown=0,goal,waypoints=[];
 let retreat=false,shout=false;
 function set(next){
  phase=next;age=0;state.scene.phase=next;
  events.phase(next,side);
 }
 function reset(){
  prev=NaN;lost=0;waypoints.length=0;guard.copy(home);
  if(phase!=='PATROL')set('PATROL');
 }
 function begin(p){
  side=Math.sign(gateU(p))||1;
  if(state.player.outfit==='compliant'){events.approve();cooldown=2;return;}
  lost=0;shout=false;retreat=false;
  feet.x=home.x;feet.z=home.z;feet.y=home.y-.089;feet.supportId='ground';
  waypoints=side>0?[atGate(-1.4,4.65),atGate(3.55,4.65)]:[];
  waypoints.push(atGate(side*3.65,2.9));
  set('WARN');
 }
 function step(dt,p){
  age+=dt;cooldown=Math.max(0,cooldown-dt);
  const v=gateV(p),u=gateU(p);
  if(phase==='PATROL'){
   const hidden=state.player.held==='umbrella'&&state.player.showing;
   if(cooldown===0&&crosses(prev,p)&&(!hidden||Math.abs(u)<6.6))begin(p);
   prev=v;return;
  }
  prev=v;
  if(phase==='RELEASE'){
   if(age>.9){reset();prev=v;}
   return;
  }
  if(phase==='DRAG_OUT')return;
  if(phase==='WARN'){
   if(age>=1)set('CHASE');
   return;
  }
  if(!shout&&age>.35){events.shout();shout=true;}
  if(waypoints.length&&distance(feet,waypoints[0])<.26)waypoints.shift();
  const aim=waypoints[0]??p;
  const d=distance(feet,aim),speed=Math.min(4.72,2.65+age*3.3);
  const k=Math.min(1,dt*speed/Math.max(.001,d));
  mover.move(feet,(aim.x-feet.x)*k,(aim.z-feet.z)*k,dt);
  guard.set(feet.x,feet.y+.089,feet.z);
  const seen=visible(feet,p,mover);
  lost=seen?0:lost+dt;
  if(v>4.5||lost>2.4||age>10||Math.abs(u)>18||v< -34||distance(feet,p)>25){
   cooldown=2.5;retreat=true;set('RELEASE');events.escaped();return;
  }
  const sheltered=state.player.held==='umbrella'&&state.player.showing;
  if(seen&&distance(feet,p)<(sheltered?.86:1.03)&&age>(sheltered?1.05:.65)){
   goal=atGate(side*4.7,8.45);
   const safe={};
   if(!mover.place(safe,goal)){reset();return;}
   state.player.offenseCount++;
   set('DRAG_OUT');
  }
 }
 return {
  step,reset,get phase(){return phase;},get side(){return side;},
  get returning(){return phase==='RELEASE'&&retreat;},
  release(p){
   if(phase!=='DRAG_OUT')return;
   mover.place(p,goal);
   cooldown=1.5;prev=gateV(p);set('RELEASE');
  }
 };
}
