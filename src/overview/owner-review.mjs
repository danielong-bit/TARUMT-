// Find the editable surface under a report. A tap on the middle of a
// long road segment or on the edge of a large wing is far from its nodes.
import {validPosition} from './draft.mjs';
export function nearbyModel(plan,groups,point){
 if(!validPosition(point))return null;
 let closest=14,match=null;
 for(const {key,parts} of groups.values())for(const i of parts){
  const w=plan.wings[i],dx=point.x-w.x,dz=point.z-w.z;
  const c=Math.cos(w.yaw||0),s=Math.sin(w.yaw||0);
  const d=Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-w.w/2),Math.max(0,Math.abs(dx*s+dz*c)-w.d/2));
  if(d<closest){closest=d;match={type:'build',key};}
 }
 plan.roads.forEach(([,points,width],key)=>{
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
   const u=point.x-x,v=point.z-z;
   const t=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
   const d=Math.max(0,Math.hypot(u-t*dx,v-t*dz)-width/2);
   if(d<closest){closest=d;match={type:'road',key};}
  }
 });
 return match;
}

// Closing a report may cancel its read, never an intentional status save.
// A new read of that report waits for the outstanding write, while other
// reports stay interactive. Never store private report data in localStorage.
export function pendingStatuses(){
 const pending=new Map();
 return {
  save(id,request){
   if(pending.has(id))return pending.get(id);
   const response=Promise.resolve().then(request).finally(()=>pending.delete(id));
   pending.set(id,response);
   return response;
  },
  wait(id){return id===undefined?Promise.allSettled([...pending.values()]):pending.get(id)?.catch(()=>{});}
 };
}
