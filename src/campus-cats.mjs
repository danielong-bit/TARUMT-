import {catHunt,dens} from './cat-hunt.mjs';
import {campusVisitors} from './campus-visitors.mjs';
// Two private-demo ambient cats. No respawn, physics obstacle, or road wandering.
// The supplied asset's authored morph sequence is reused; no rigid-body fake gait.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const CAT_SPOTS=Object.freeze([
 {label:'Main Library',candidates:[[-33.6,-81.25],[-34.05,-81.64],[-33.3,-81.64]],yaw:.8,phase:0},
 {label:'Yum Yum',candidates:[[-54.85,6.12],[-55.15,7.1],[-55.40,6.45],[-56.2,8.25]],yaw:2.25,phase:3.7}
]);
export function selectCatSpots(mover,sites=CAT_SPOTS){
 return sites.flatMap(site=>{
  for(const [x,z] of site.candidates){
   const candidates=mover.field.at(x,z),ground=candidates.find(f=>f.id==='ground');
   for(const f of candidates.slice().sort((a,b)=>b.y-a.y)){
    if(!ground||Math.abs(f.y-ground.y)>1.2)continue;
    const p={bodyHeight:.40};
    if(!mover.place(p,{x,z,id:f.id})||!mover.open(x,p.y,z,.40))continue;
    // Verify the footprint remains on one walkable surface with no tall obstruction.
    const corners=[[-.28,-.28],[-.28,.28],[.28,-.28],[.28,.28]];
    if(!corners.every(([dx,dz])=>mover.open(x+dx,p.y,z+dz,.40)&&mover.field.at(x+dx,z+dz).some(s=>s.id===f.id&&Math.abs(s.y-p.y)<.13)))continue;
    return [{...p,label:site.label,yaw:site.yaw,phase:site.phase}];
   }
  }
  return [];
 });
}
export function catVisible(enabled,era,distance,dy,lite=false){return enabled&&era<.45&&distance<(lite?25:35)&&Math.abs(dy)<5;}
export function installCampusCats(T,scene,options){
 const {mover,url,lite,reduce}=options;
 const visitors=campusVisitors(T,scene,mover,reduce);
 const spots=url?selectCatSpots(mover):selectCatSpots(mover,dens.map(([label,,candidates])=>({label,candidates,yaw:.6}))),root=new T.Group();root.name='Campus cats · present only';scene.add(root);
 const hunt=!url&&options.canvas?catHunt(T,root,spots,options):null;
 let enabled=true,dead=false,status=url?'waiting':'disabled',error='',asset=null,pending=null;const cats=[];
 let shadowTex,shadowGeo,shadowMat;
 function mount(gltf){
  if(dead)return;
  const model=gltf.scene,clip=gltf.animations[0];if(!clip)throw Error('Cat animation missing');
  const bounds=new T.Box3().setFromObject(model,true),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  if(!Number.isFinite(size.y)||size.y<.05||size.z<.1)throw Error('Invalid cat model dimensions');
  const scale=.32/size.y;
  model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;}});
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(7,12,10,.48)');g.addColorStop(1,'rgba(7,12,10,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  shadowTex=new T.CanvasTexture(c);shadowGeo=new T.PlaneGeometry(.48,.73);shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.62});
  for(const spot of spots){
   const wrapper=new T.Group(),pivot=new T.Group(),base=model.clone(true);
   pivot.add(base);pivot.scale.setScalar(scale);base.position.x-=center.x;base.position.y-=bounds.min.y;base.position.z-=center.z;
   const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;wrapper.add(shadow,pivot);
   wrapper.position.set(spot.x,spot.y,spot.z);wrapper.rotation.y=spot.yaw;wrapper.visible=false;root.add(wrapper);
   const mixer=new T.AnimationMixer(base);const action=mixer.clipAction(clip);action.setLoop(T.LoopPingPong,Infinity).play();mixer.setTime(spot.phase);
   cats.push({spot,wrapper,mixer,action,t:spot.phase});
  }
  asset=gltf;status='ready';
 }
 function start(){
  if(status!=='waiting'||!spots.length)return pending??Promise.resolve();status='loading';
  pending=new GLTFLoader().loadAsync(url).then(mount).catch(e=>{status='error';error=String(e.message||e)});
  return pending;
 }
 return {visitorsReady:visitors.ready,prepare:start,enable(on){enabled=!!on;if(!enabled)root.visible=false;},
  tick(t,dt,p,camera,era){
   root.visible=enabled&&era<.45;
   visitors.tick(t,dt,p,root.visible,options.motion?.reduceMotion);hunt?.tick(t,p,dt);
   if(root.visible&&status==='waiting'&&spots.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<58))start();
   for(const c of cats){
    const s=c.spot,d=Math.hypot(s.x-p.x,s.z-p.z);c.wrapper.visible=catVisible(enabled,era,d,s.y-p.y,lite);
    if(c.wrapper.visible&&!(options.motion?.reduceMotion??reduce)){const elapsed=Math.min(.055,Math.max(0,dt));c.mixer.update(elapsed);c.t+=elapsed;}
   }
  },
  stats:()=>({status,error,spots:spots.map(({label,x,y,z,supportId})=>({label,x,y,z,supportId})),visible:root.visible?cats.filter(c=>c.wrapper.visible).length:0,poses:cats.map(c=>({label:c.spot.label,visible:root.visible&&c.wrapper.visible,time:c.t,clipTime:c.action.time}))}),
  dispose(){visitors.dispose();hunt?.dispose();dead=true;scene.remove(root);for(const c of cats){c.mixer.stopAllAction();c.mixer.uncacheRoot(c.mixer.getRoot());}shadowTex?.dispose();shadowGeo?.dispose();shadowMat?.dispose();
   const gs=new Set(),ms=new Set(),ts=new Set();asset?.scene.traverse(o=>{if(o.isMesh){gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m);}});for(const g of gs)g.dispose();for(const m of ms){for(const v of Object.values(m))if(v?.isTexture)ts.add(v);m.dispose();}for(const t of ts)t.dispose();}
 };
}
