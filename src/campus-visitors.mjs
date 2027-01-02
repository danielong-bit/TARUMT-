import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {studentFriend} from './campus-friends.mjs';

// Anchors along the existing Gate 1, CITC and library pedestrian routes.
export const stops=[
 ['Nailoong',-13.75,42.48,1.78],
 ['Amir',-8.1,44.11,-1.9],
 ['Mei',-98.1,120.68,1.9],
 ['Dev',-31.94,-81.18,1.54]
];
function floor(mover,x,z){
 const surfaces=mover.field.at(x,z),ground=surfaces.find(f=>f.id==='ground');
 for(const f of surfaces.slice().sort((a,b)=>b.y-a.y)){
  if(!ground||Math.abs(f.y-ground.y)>1.2)continue;
  const p={bodyHeight:1.8};
  if(mover.place(p,{x,z,id:f.id})&&mover.open(x,p.y,z,1.8))return p.y;
 }
}
function anchor(mover,x,z,yaw){
 for(const offset of [0,.38,-.38,.8,-.8,1.2,-1.2]){
  const u=x+offset*Math.sin(yaw),v=z+offset*Math.cos(yaw),y=floor(mover,u,v);
  if(Number.isFinite(y))return [u,y,v];
 }
}
function release(root){
 const resources=new Set();
 root.traverse(o=>{
  if(o.isSkinnedMesh)resources.add(o.skeleton);
  if(o.geometry)resources.add(o.geometry);
  if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map);}
 });
 for(const r of resources)r.dispose();
}
export function campusVisitors(T,scene,mover,reduce){
 const group=new T.Group(),actors=[];
 group.name='Campus visitors';scene.add(group);
 const spots=stops.map(([,x,z,yaw])=>anchor(mover,x,z,yaw));
 let disposed=false,mixer;
 function place(i,actor){
  const [name,,,yaw]=stops[i],{root}=actor;
  root.name=name;root.rotation.y=yaw;root.position.fromArray(spots[i]);
  root.visible=false;group.add(root);
  const shadow=new T.Mesh(new T.CircleGeometry(i?.29:.38,24),
   new T.MeshBasicMaterial({color:0x152437,transparent:true,opacity:.24,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.016;shadow.scale.y=.66;root.add(shadow);
  actors.push({...actor,yaw,i});
 }
 for(let i=1;i<4;i++)if(spots[i])place(i,studentFriend(T,i-1));
 // Inline GLB keeps the offline player independent of external asset URLs.
 const files=import.meta.env?.MODE?import.meta.glob('./assets/nailoong.glb',{query:'?inline',import:'default',eager:true}):{};
 const url=files['./assets/nailoong.glb'];
 const ready=url&&spots[0]&&new GLTFLoader().loadAsync(url).then(({scene:model,animations})=>{
  if(disposed){release(model);return;}
  model.traverse(o=>{if(o.isSkinnedMesh)o.userData.warmWalk=true;});
  const root=new T.Group();model.scale.setScalar(.046);model.position.y=.017;root.add(model);
  mixer=new T.AnimationMixer(model);
  const clips=Object.fromEntries(animations.map(a=>[a.name,mixer.clipAction(a)]));
  let active,age=0;
  function play(action){
   if(active===action)return;
   active?.fadeOut(.24);active=action.reset().fadeIn(.24).play();age=0;
  }
  active=clips.Idle.play();mixer.update(0);
  const [x,y,z]=spots[0],yaw=stops[0][3],dx=Math.sin(yaw),dz=Math.cos(yaw);
  const safe=Array.from({length:10},(_,n)=>n/10).every(s=>Math.abs(floor(mover,x-dx*s,z-dz*s)-y)<.07);
  let step=0;
  place(0,{root,pose(t,d,angle,dt){
   age+=dt;
   if(active===clips.Laugh&&age>=7.95)play(clips.Idle);
   if(active===clips.Idle&&d<4.6&&age>1)play(clips.Laugh);
   if(active===clips.Idle&&d>6&&age>4&&safe)play(clips.Walk);
   if(active===clips.Walk){
    const progress=Math.min(age/2,1);
    step=.45*(1-Math.cos(progress*Math.PI*2));
    root.position.set(x-step*dx,y,z-step*dz);
    model.rotation.y=Math.PI*(1+Math.tanh((.5-progress)*18))*.5;
    if(progress===1){model.rotation.y=0;play(clips.Idle);}
   }else model.rotation.y+=.08*(Math.max(-1,Math.min(1,Math.atan2(Math.sin(angle),Math.cos(angle))))-model.rotation.y);
   mixer.update(dt);
  }});
 }).catch(e=>console.warn('Nailoong model',e.message));
 return {
  ready,
  tick(t,dt,p,visible,reduced=reduce){
   group.visible=visible;
   if(!visible)return;
   for(const {root,yaw,pose} of actors){
    const x=p.x-root.position.x,z=p.z-root.position.z,d=Math.hypot(x,z);
    root.visible=d<42&&Math.abs(p.y-root.position.y)<7;
    if(root.visible&&!reduced)pose(t,d,Math.atan2(x,z)-yaw,Math.max(0,Math.min(.06,dt)));
   }
  },
  dispose(){disposed=true;mixer?.stopAllAction();scene.remove(group);release(group);}
 };
}
