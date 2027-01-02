import {YIELD_NEAR} from './life-student-yield.mjs';
import {activityBeat,makeActivityRig} from './life-student-activities.mjs';
import {yumQueueBeat} from './block-l/service-life.mjs';

// Route motion and gait use the same elapsed time. Near walkers already
// upload world-space bones every step, so sample those bones on every draw.
// Farther walkers get independent deadlines, never a nearest-first queue.
export function walkPose(av,slot,model,{fresh,moving,pace,s,d,inView,elapsed,a}){
 // Reduced camera motion must never detach the stride from route travel.
 const walking=moving&&pace>0;
 if(fresh){
  av.action.reset().play();
  av.action.time=(a.idx*.137)%model.walk.duration;
  av.mixer.update(0);
  slot.standWeight=walking?0:1;
  slot.phaseDelta=0;slot.poseDelay=0;
 }
 const interval=d<=14?0:d<=28?1/30:1/16;
 let changed=fresh;
 if(walking){
  slot.phaseDelta+=elapsed*pace*model.walk.duration/(model.stride*s);
  slot.poseDelay-=elapsed;
  if(inView&&(slot.poseDelay<=0||!slot.walking)){
   av.action.timeScale=1;
   av.mixer.update(slot.phaseDelta%model.walk.duration);
   slot.phaseDelta=0;
   slot.poseDelay=Math.max(0,Math.min(interval,slot.poseDelay+interval));
   changed=true;
  }
 }else{
  slot.phaseDelta=slot.poseDelay=0;
 }
 slot.walking=walking;
 // Always finish the step, even at a distant route endpoint. Newly
 // visible, stationary students should already have both feet planted.
 const rest=walking?0:1,prev=slot.standWeight;
 const blend=rest+(prev-rest)*Math.exp(-12*elapsed);
 slot.standWeight=Math.abs(blend-rest)<.002?rest:blend;
 av.standRig.apply(slot.standWeight);
 return changed||prev!==slot.standWeight;
}

export function studentPose(T,av,slot,model,template,params){
 const {activity,t,reduce,d,a,sep,engaged,fresh,inView,budget}=params;
 if(activity&&model===template&&!av.rig)av.rig=makeActivityRig(T,av);
 const posing=activity&&av.rig?.usable;
 if(!posing)return {posing:false,sampled:false,dirty:walkPose(av,slot,model,params),
  label:activity?.kind==='queue'?yumQueueBeat(activity,t,reduce).action:null};
 const beat=activity.kind==='queue'?yumQueueBeat(activity,t,reduce):activityBeat(activity.kind,t,a.idx,reduce,d<YIELD_NEAR&&sep<1.3);
 if(engaged){beat.lift=0;beat.look=0;}
 const interval=reduce?.5:d<=7?1/30:d<=16?1/16:d<=35?1/6:.5;
 const sampled=fresh||(budget>0&&inView&&d<=40&&t-slot.poseAt>=interval);
 if(sampled){
  beat.handPhase=reduce?0:t*1.67+a.idx*1.26;
  const tool=av.tools[activity.kind];
  av.rig.pose(activity,beat,tool);
  if(tool)tool.visible=true;
  slot.poseAt=t;
 }
 return {posing,sampled,dirty:sampled,label:beat.action};
}
