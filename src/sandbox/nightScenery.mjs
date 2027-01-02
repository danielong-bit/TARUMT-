import {BoxGeometry,CircleGeometry,Group,MeshBasicMaterial,SphereGeometry,Vector3} from 'three';
import {batch,block,discard,label,near,sign,solid,station} from './atmosphereArt.mjs';

function shuttle(ctx){
 const g=station(ctx,'bus',-3.5,4);
 g.name='T250 · last service';
 const body=batch(g,new BoxGeometry(),32,true);
 body.put(0,1.3,0,0xa6b7c1,2.54,2.18,8.7);
 body.put(0,.8,0,0x314f88,2.6,.18,8.78);
 body.put(0,1.79,0,0x080f19,2.56,1.08,8.74);
 for(const side of [-1,1]){
  for(let i=-3;i<=3;i++)body.put(side*1.288,1.8,i,0x67768b,.06,1.11,.09);
  for(const z of [-2.92,2.96])body.put(side*1.16,.39,z,0x05070c,.34,.78,.88);
  body.put(side*.95,.7,4.4,0xffddae,.4,.15,.08);
 }
 body.flush();
 sign(g,0,2.19,4.39,2.1,.28,label('T250    01:23    EMPTY','#090909','#ffb666'));
 return g;
}
function lift(ctx){
 const g=station(ctx,'h',-1.7,3.4);
 g.name='Block H · no call button';
 block(g,0x0c121d,0,1.4,-1.2,2.5,2.8,.08,true);
 block(g,0xd3e7ed,0,2.58,-.32,2.18,.12,1.64,true);
 block(g,0x1d334b,0,2.66,.07,4.25,.46,.28);
 const doors=[];
 for(const side of [-1,1]){
  block(g,0x253349,side*1.56,1.24,.1,1,2.5,.22);
  doors.push(block(g,0x657389,side*.52,1.22,0,1.035,2.45,.12,true));
 }
 sign(g,0,2.65,.23,1.58,.3,label('H    ↑    13','#080d15','#ffa370'));
 return {g,doors};
}
function watchers(ctx){
 const g=station(ctx,'h',3.1,6.8);
 g.name='Night patrol · silent queue';
 const bodies=batch(g,new BoxGeometry(),30,true);
 const faces=batch(g,new SphereGeometry(1,8,6),5,true);
 for(let i=-2;i<=2;i++){
  const x=i*.76,y=.12*Math.abs(i);
  bodies.put(x,y/2,0,0x33414a,.76,y+.01,.83);
  bodies.put(x,1.21+y,0,0x0a0911,.41,.76,.28);
  faces.put(x,1.73+y,.01,0x05060b,.15,.19,.15);
  for(const side of [-1,1]){
   bodies.put(x+side*.108,.47+y,0,0x0a0911,.17,.96,.2);
   bodies.put(x+side*.25,1.135+y,0,0x0a0911,.09,.77,.18);
  }
 }
 bodies.flush();faces.flush();return g;
}
export function nightScenery(ctx){
 const {state,world,camera,player}=ctx;
 const bus=shuttle(ctx),liftRoom=lift(ctx),queue=watchers(ctx);
 const shadow=new Group();world.add(shadow);
 for(const side of [-1,1]){
  const oval=solid(shadow,new CircleGeometry(1,18),new MeshBasicMaterial({
   color:0x030411,transparent:true,opacity:.52,depthWrite:false
  }),side*.128,.017,0);
  oval.scale.set(.16,.86,1);oval.rotation.x=-Math.PI/2;
  const head=solid(shadow,new CircleGeometry(.19,18),oval.material,side*.12,.017,.86);
  head.rotation.x=-Math.PI/2;
 }
 const aim=new Vector3(),foot=new Vector3();
 let aperture=0;
 function tick(active,dt){
  const {kids,reduceMotion}=state.scene;
  bus.visible=active&&near(player,bus.position,42);
  queue.visible=active&&!kids&&near(player,queue.position,35);
  const g=liftRoom.g;
  g.visible=active&&near(player,g.position,36);
  if(g.visible){
   const goal=near(player,g.position,5.8)?1:0;
   aperture=reduceMotion?goal:aperture+(goal-aperture)*(1-Math.exp(-dt*2.7));
   liftRoom.doors.forEach((door,i)=>door.position.x=(2*i-1)*(.52+aperture*1.02));
  }
  shadow.visible=active&&!kids;
  if(shadow.visible){
   camera.getWorldDirection(aim);shadow.rotation.y=Math.atan2(-aim.x,-aim.z);
   shadow.position.copy(player).addScaledVector(aim,-.54);shadow.position.y=player.y+.057;
  }
  foot.copy(player);g.worldToLocal(foot);
  return g.visible&&aperture>.67&&Math.abs(foot.x)<.94&&foot.z<.38&&foot.z>-1.29;
 }
 return {tick,dispose(){for(const g of [bus,queue,liftRoom.g,shadow])discard(g);}};
}
