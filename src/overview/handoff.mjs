// A single pending destination owns the transition. Loading can finish after
// cancellation without sending the player to a stale entry point.
export function handoff({prepare,enter,change}){
 let pending=null,ready=false;
 function finish(){
  if(!pending||!ready||!pending.framed)return;
  const {action}=pending;
  pending=null;
  change(enter(action)?'entered':'unavailable');
 }
 function cancel(){
  pending=null;change('idle');
 }
 return {
  get busy(){return !!pending;},
  start(action){
   if(pending)return;
   const request=pending={action,framed:false};
   change('loading');
   prepare(action,()=>{
    if(pending!==request)return;
    request.framed=true;finish();
   },()=>pending===request);
  },
  ready(){ready=true;finish();},cancel
 };
}

// One heading for the last aerial frame and the first view on the track.
export const roofStart=Object.freeze({
 id:'arena.sky-field',label:'Sky Field · Arena L6',x:-17.45,z:5.2,yaw:-1.28,pitch:-.074
});

export function approachFrame(origin,point,heading){
 const {arrival,x,z,h}=point;
 const a=origin.a+Math.atan2(Math.sin(heading-origin.a),Math.cos(heading-origin.a));
 if(arrival==='gate-1')return {x,z,a,t:.106,d:24,height:2.95};
 if(arrival==='arena-roof')return {x,z,a,t:.29,d:88,height:19};
 if(arrival==='resume')return {x,z,a,t:.54,d:56,height:Math.max(2,h+1.65)};
 return {x,z,a,t:.48,d:Math.max(54,h*4.1),height:h*.55};
}
