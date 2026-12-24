// Actual seated, rigged campus avatars. They share the existing GLB decode;
// only the clothing materials are cloned (the source geometry/textures stay shared).
import {makeActivityRig} from './life-student-activities.mjs';
import {coachPassengerSeats} from './coach-cabin.mjs';

export function createCoachPassengers(T,cabin,{loadStudent,lite=false,reduce=false}={}){
 const host=new T.Group();host.name='Shuttle / seated passengers';host.visible=false;cabin.add(host);
 const seats=coachPassengerSeats.slice(0,lite?3:6),riders=[],materials=new Set();
 let template=null,status=loadStudent?'loading':'unavailable',visible=false,dead=false,last=-Infinity;
 const tints=[0xabc3dd,0xd9bba3,0xc4d7bc,0xcab6db,0xe5cb99,0xaac8c6];
 function populate(){
  if(!template||dead||riders.length)return;
  for(const [i,seat] of seats.entries()){
   const av=template.instantiate();av.action.stop();
   av.wrapper.name='Coach passenger '+(i+1);
   av.wrapper.position.set(seat.x,.681,seat.z-.04);
   av.wrapper.scale.setScalar((1.58+(i%3)*.035)/template.originalHeight);
   av.wrapper.rotation.y=i%3===1?.035:i%3===2?-.035:0;
   const cloned=new Map();
   av.wrapper.traverse(o=>{if(!o.isMesh)return;const cloneMat=m=>{
    if(cloned.has(m))return cloned.get(m);
    const c=m.clone();if(c.color&&/dress|pants/i.test(c.name))c.color.multiply(new T.Color(tints[i]));
    if(c.emissive){c.emissive.setRGB(.40,.36,.31);c.emissiveMap=c.map??null;c.emissiveIntensity=.24;}
    materials.add(c);cloned.set(m,c);return c;
   };o.material=Array.isArray(o.material)?o.material.map(cloneMat):cloneMat(o.material);});
   host.add(av.wrapper);
   const rig=makeActivityRig(T,av);if(!rig.usable){av.clear();av.wrapper.removeFromParent();continue;}
   riders.push({av,rig,seat,id:i});
   // The hips are anchored to the real seat cushion; knees and feet bend into the row's leg space.
   rig.pose({kind:'ride',seat:.42},{lift:0,look:seat.look,breath:0});
  }
  status=riders.length===seats.length?'ready':'partial';
 }
 if(loadStudent)Promise.resolve().then(loadStudent).then(t=>{if(dead)return;template=t;status='ready';if(visible)populate();}).catch(()=>{status='error';});
 return {
  setVisible(on){visible=!!on;host.visible=visible;if(visible)populate();},
  tick(t){if(!visible||!riders.length||(!reduce&&t-last<1/(lite?12:20))||(reduce&&last!==-Infinity))return;last=t;
   for(const {rig,seat,id} of riders){const time=reduce?0:t,phase=id*1.73;
    rig.pose({kind:'ride',seat:.42},{lift:0,look:seat.look+Math.sin(time*.32+phase)*.15,breath:Math.sin(time*1.5+phase)*.008});
   }
  },
  stats:()=>({seated:riders.length,status}),
  dispose(){dead=true;for(const r of riders){r.rig.reset();r.av.clear();}host.removeFromParent();for(const m of materials)m.dispose();riders.length=0;}
 };
}
