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
   });
  },
  ready(){ready=true;finish();},cancel
 };
}
