import {visibleActor} from './floorChaos.mjs';
import {CylinderGeometry,DoubleSide,Group,InstancedMesh,Matrix4,PlaneGeometry,
 ShaderMaterial,SphereGeometry,Vector3} from 'three';
import {batch,discard,near} from './atmosphereArt.mjs';
import {sandboxEvents} from './contracts.mjs';

export const rainCount=(quality,reduced)=>reduced?96:quality==='low'?260:quality==='high'?1250:680;
export const coversRain=p=>p.held==='umbrella'&&!!p.showing;
const roadPattern=/asphalt|walkway|footpath|paving|pavement|terracotta setts|herringbone|sidewalk|paver|concrete path|kerb|curb|pedestrian|campus road/i;

// Keep the pre-existing texture and shader, and restore the original surface on exit.
export function wetRoads(scene){
 const dry=new Map();
 scene.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m?.isMeshStandardMaterial||dry.has(m)||m.transparent)continue;
   if(!roadPattern.test(m.name+' '+o.name+' '+(m.map?.name??'')))continue;
   dry.set(m,[m.roughness,m.metalness,m.envMapIntensity]);
   m.envMapIntensity=Math.max(1.18,m.envMapIntensity);
   m.roughness=Math.min(.27,m.roughness);m.metalness=Math.max(.1,m.metalness);
  }
 });
 return ()=>{for(const [m,[r,k,intensity]] of dry){m.roughness=r;m.metalness=k;m.envMapIntensity=intensity;}dry.clear();};
}

function streakPool(){
 const mat=new ShaderMaterial({
  uniforms:{time:{value:0},wind:{value:1},shield:{value:0},flash:{value:0}},
  depthWrite:false,transparent:true,side:DoubleSide,
  vertexShader:`
   uniform float time,wind,shield;
   varying float alpha;
   void main(){
    vec3 phase=instanceMatrix[3].xyz;
    vec3 pos=position;
    float fall=mod(phase.y-time*(7.5+phase.z*.11)*wind,10.);
    vec3 p=vec3(mod(phase.x+time*.58,20.)-10.,fall,phase.z-10.);
    p.xz=mod(p.xz-modelMatrix[3].xz+10.,20.)-10.;
    float radius=length(p.xz);
    pos.y*=.12+.009*phase.y;
    pos.x=pos.x*.014-pos.y*.13;
    alpha=(1.-smoothstep(7.,10.,radius))*smoothstep(.28,.8,radius);
    alpha*=1.-shield*(1.-smoothstep(.92,1.3,radius))*(1.-smoothstep(1.86,2.15,fall));
    vec4 center=modelViewMatrix*vec4(p,1.);
    center.xy+=pos.xy;
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   uniform float flash;
   varying float alpha;
   void main(){
    gl_FragColor=vec4(vec3(.69,.81,.95)+flash*.32,.47*alpha);
    #include <colorspace_fragment>
   }`
 });
 mat.forceSinglePass=true;
 const pool=new InstancedMesh(new PlaneGeometry(1,1),mat,1250);
 const m=new Matrix4();
 for(let i=0;i<1250;i++){
  pool.setMatrixAt(i,m.makeTranslation(Math.random()*20,Math.random()*10,Math.random()*20));
 }
 pool.name='KL · monsoon streaks';pool.frustumCulled=false;
 return pool;
}

// Towering overcast sky and dark fog come from setWalkLight(16.5, 'rain').
export function installRain(ctx){
 const {state,scene,world,player,actors}=ctx;
 const group=new Group();group.visible=false;world.add(group);
 const drops=streakPool();drops.userData.warmWalk=true;group.add(drops);
 const u=drops.material.uniforms;
 const cloth=batch(group,new SphereGeometry(1,10,4,0,Math.PI*2,0,Math.PI/2),24);
 const shaft=batch(group,new CylinderGeometry(.012,.012,1,5),24);
 const palette=[0xef6355,0x2785b7,0xfbb945,0x9065bf];
 let t=0,next=13,bolt=0,restore=null,thunder=0;
 const cue=(key,active=true)=>state.emit(sandboxEvents.sfx,{key,active});
 function tick(dt,active){
  const on=active&&state.scene.machine==='rain';
  if(on!==group.visible){
   group.visible=on;cue('rain',on);
   if(on){restore=wetRoads(scene);t=0;next=10;thunder=bolt=0;}
   else{restore?.();restore=null;}
  }
  if(!on)return;
  const {quality,reduceMotion,kids}=state.scene;
  t+=dt;
  if(t>next){
   next=t+17+Math.random()*12;
   thunder=1.4;
   if(!reduceMotion&&!kids)bolt=.4;
  }
  if(thunder>0&&(thunder-=dt)<=0)cue('thunder');
  const protectedByBag=coversRain(state.player);
  const inside=(player.supportId==='yum-hall'||ctx.field.at(player.x,player.z).some(s=>s.y>player.y+1.7&&s.y<player.y+5.8));
  drops.visible=!inside;
  bolt=Math.max(0,bolt-dt);
  u.flash.value=bolt*2.5;
  drops.position.copy(player);
  drops.count=rainCount(quality,reduceMotion);
  u.time.value=t;u.wind.value=reduceMotion?.32:1;
  u.shield.value=protectedByBag?1:0;
  cloth.clear();shaft.clear();
  let i=0;
  for(const {root,role} of actors){
   i++;
   if(!visibleActor(root)||role==='night_entity'||!near(root.position,player,quality==='low'?13:23))continue;
   if(role==='guard'&&state.scene.phase!=='PATROL')continue;
   const {x,y,z}=root.position,h=1.86*root.scale.y;
   const a=root.rotation.y;
   const sx=x+.265*Math.cos(a),sz=z-.265*Math.sin(a);
   cloth.put(sx,y+h+.15,sz,palette[i%4],.695,.295,.695);
   shaft.put(sx,y+h-.116,sz,0x353743,1,.96,1);
  }
  cloth.flush();shaft.flush();
 }
 return {tick,dispose(){if(group.visible)cue('rain',false);restore?.();discard(group);}};
}
