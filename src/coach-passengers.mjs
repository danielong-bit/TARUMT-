// Leave the articulated driver's wheel grip and a single GLB passenger intact.
// The remaining seats use the same low-cost joints as the canteen diners.
import {CharacterAdapter} from './sandbox/characterAdapter.mjs';
import {makeActivityRig} from './life-student-activities.mjs';
import {coachPassengerSeats} from './coach-cabin.mjs';

function seatedClassmate(i,shirt){
 const actor=new CharacterAdapter({role:'diner',shirt,skin:[0xc68655,0x905933,0xe1a879][i%3],hair:i%2?0x321e18:0x151a20});
 const joints=actor.animation.bones;
 const scale=(1.58+i%3*.035)/1.84;
 actor.root.scale.setScalar(scale);
 joints.get('hips').position.y=.42/scale+.118;
 for(const side of ['left','right']){
  joints.get(side+'upleg').rotation.x=-1.44;
  joints.get(side+'leg').rotation.x=1.46;
  joints.get(side+'arm').rotation.x=-.32;
  joints.get(side+'forearm').rotation.x=-1.04;
 }
 const av={wrapper:actor.root,clear:()=>actor.dispose()};
 const rig={usable:true,pose(_station,{look,breath}){
  joints.get('head').rotation.y=look;
  joints.get('spine').rotation.x=.06+breath;
 },reset(){}};
 return {av,rig};
}

export function createCoachPassengers(T,cabin,{loadStudent,lite=false,reduce=false}={}){
 const host=new T.Group();host.name='Shuttle / seated passengers';host.visible=false;cabin.add(host);
 const seats=coachPassengerSeats.slice(0,lite?3:6),riders=[],materials=new Set();
 const shadowPixels=new Uint8Array(32*32*4);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4,d=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);shadowPixels[i]=shadowPixels[i+1]=shadowPixels[i+2]=255;shadowPixels[i+3]=Math.round(Math.max(0,1-d)**2*205);}
 const contactTex=new T.DataTexture(shadowPixels,32,32,T.RGBAFormat);contactTex.needsUpdate=true;contactTex.magFilter=T.LinearFilter;contactTex.minFilter=T.LinearFilter;
 const contactGeo=new T.PlaneGeometry(.38,.45),contactMat=new T.MeshBasicMaterial({map:contactTex,color:0x0b1420,transparent:true,depthWrite:false,opacity:.65,polygonOffset:true,polygonOffsetFactor:-1});
 let template=null,status=loadStudent?'loading':'unavailable',visible=false,dead=false,last=-Infinity,driver=null,lastSteering=Infinity,riderCursor=0;
 const tints=[0xabc3dd,0xd9bba3,0xc4d7bc,0xcab6db,0xe5cb99,0xaac8c6];
 function materializeAvatar(av,i,driverUniform=false){
  const cloned=new Map();
  av.wrapper.traverse(o=>{if(!o.isMesh)return;o.receiveShadow=true;o.castShadow=!lite;const cloneMat=m=>{
   if(cloned.has(m))return cloned.get(m);
   const c=m.clone();
   if(c.color&&/dress|pants/i.test(c.name))c.color.multiply(new T.Color(driverUniform?0x384e72:tints[i]));
   if(c.emissive){c.emissive.setRGB(.40,.36,.31);c.emissiveMap=c.map??null;c.emissiveIntensity=.15;}
   materials.add(c);cloned.set(m,c);return c;
  };o.material=Array.isArray(o.material)?o.material.map(cloneMat):cloneMat(o.material);});
 }
 function populate(){
  if(!template||dead||riders.length)return;
  for(const [i,seat] of seats.entries()){
   const classmate=i?seatedClassmate(i,tints[i]):null;
   const av=classmate?.av??template.instantiate();
   if(!classmate){
    av.action.stop();
    av.wrapper.scale.setScalar(1.58/template.originalHeight);
    materializeAvatar(av,i);
   }
   av.wrapper.name='Coach passenger '+(i+1);
   av.wrapper.position.set(seat.x,.681,seat.z-.04);
   av.wrapper.rotation.y=i%3===1?.035:i%3===2?-.035:0;
   host.add(av.wrapper);
   const shadow=new T.Mesh(contactGeo,contactMat);shadow.rotation.x=-Math.PI/2;shadow.position.set(seat.x,.688,seat.z+.31);host.add(shadow);
   const rig=classmate?.rig??makeActivityRig(T,av);if(!rig.usable){av.clear();av.wrapper.removeFromParent();continue;}
   riders.push({av,rig,seat,id:i});
   // The hips are anchored to the real seat cushion; knees and feet bend into the row's leg space.
   rig.pose({kind:'ride',seat:.42},{lift:0,look:seat.look,breath:0});
   av.skelCtrl?.markDirty();
  }
  const av=template.instantiate();av.action.stop();av.wrapper.name='Coach driver / seated at right-hand wheel';
  av.wrapper.position.set(-.67,.61,2.47);const scale=1.64/template.originalHeight;av.wrapper.scale.setScalar(scale);
  materializeAvatar(av,0,true);host.add(av.wrapper);
  const rig=makeActivityRig(T,av);
  if(rig.usable){
   const station={kind:'drive',seat:.46,wheel:{x:0,y:(1.33-.61)/scale,z:(2.92-2.47)/scale},radius:.18/scale};
   driver={av,rig,station};rig.pose(station,{lift:0,look:0,breath:0,steer:0});av.skelCtrl?.markDirty();
  }else{av.clear();av.wrapper.removeFromParent();}
  status=riders.length===seats.length&&driver?'ready':'partial';
 }
 if(loadStudent)Promise.resolve().then(loadStudent).then(t=>{if(dead)return;template=t;status='ready';if(visible)populate();}).catch(()=>{status='error';});
 return {
  setVisible(on){visible=!!on;host.visible=visible;if(visible)populate();},
  tick(t,steer=0,reduced=reduce){if(!visible)return;
   // A steering update must not consume the next passenger animation sample.
   const sample=!reduced&&t-last>=1/(lite?10:12);
   if(driver&&(Math.abs(steer-lastSteering)>.012||sample)){
    driver.rig.pose(driver.station,{lift:0,look:steer*.22,breath:reduced?0:Math.sin(t*1.3)*.006,steer});
    driver.av.skelCtrl?.markDirty();lastSteering=steer;
   }
   if(!sample)return;
   last=t;
   if(!riders.length)return;
   const {av,rig,seat,id}=riders[riderCursor%riders.length];riderCursor++;const phase=id*1.73;
   rig.pose({kind:'ride',seat:.42},{lift:0,look:seat.look+Math.sin(t*.32+phase)*.15,breath:Math.sin(t*1.5+phase)*.008});
   av.skelCtrl?.markDirty();
  },
  stats:()=>({seated:riders.length,driver:!!driver,status}),
  dispose(){dead=true;for(const r of riders){r.rig.reset();r.av.clear();}if(driver){driver.rig.reset();driver.av.clear();driver=null;}host.removeFromParent();for(const m of materials)m.dispose();contactGeo.dispose();contactMat.dispose();contactTex.dispose();riders.length=0;}
 };
}
