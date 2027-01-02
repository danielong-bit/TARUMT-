import {CylinderGeometry,MeshBasicMaterial,PerspectiveCamera,PlaneGeometry,Quaternion,Vector3} from 'three';
import {CharacterAdapter} from './characterAdapter.mjs';
import {block,discard,label,sign,solid,station} from './atmosphereArt.mjs';

const panelWidth=1.12,panelHeight=1.4;
const halfTurn=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),Math.PI);

// Off-axis frustum aligned to the glass corners. Moving left reveals the right
// side of the room, instead of turning the glass into a trailing camera.
export function reflectEye(view,mirror,position){
 view.position.copy(position);
 mirror.worldToLocal(view.position);
 const {x,y,z}=view.position;
 if(z<.16||x*x+y*y+z*z>25)return false;
 view.position.z=-z;
 mirror.localToWorld(view.position);
 mirror.getWorldQuaternion(view.quaternion).multiply(halfTurn);
 const near=view.near=z+.012,scale=near/z;
 view.projectionMatrix.makePerspective(
  (x-panelWidth/2)*scale,(x+panelWidth/2)*scale,
  (panelHeight/2-y)*scale,(-panelHeight/2-y)*scale,near,view.far);
 view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
 view.updateMatrixWorld();
 return true;
}

export function installToilet(ctx){
 const {state,player,camera,scene,mirrorFrame}=ctx;
 const room=station(ctx,'toilet');
 room.name='Red Bricks · washroom';
 const tile=0xcbdedf,rim=0x405b63;
 block(room,tile,.5,1.42,-1.86,4.06,2.84,.12);
 for(const side of [-1.48,2.48])block(room,tile,side,1.42,-.15,.09,2.84,3.4);
 block(room,0xe5f1ed,.5,2.84,-.15,4.06,.12,3.4);
 block(room,rim,.5,2.54,1.53,4.06,.53,.1);
 sign(room,.5,2.54,1.596,2.3,.42,label('WC    /    RED BRICKS','#405b63'));
 block(room,0xedffff,-.25,2.73,-.7,1.3,.03,.25,true);
 block(room,rim,-.25,1.57,-1.761,1.18,1.46,.05);
 const mirror=solid(room,new PlaneGeometry(panelWidth,panelHeight),
  new MeshBasicMaterial({color:0xa0b5c6,toneMapped:false}),-.25,1.57,-1.729);
 mirror.name='Washroom glass';
 const uv=mirror.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
 block(room,rim,-.25,.765,-1.51,1.38,.095,.56);
 for(const x of [-.58,.08]){
  solid(room,new CylinderGeometry(.27,.17,.135,18),new MeshBasicMaterial({color:0xf3f8fb}),x,.82,-1.48);
  block(room,0x7295a4,x,.89,-1.68,.05,.22,.05);
  block(room,0xb3c0c4,x,1,-1.62,.05,.04,.16);
 }
 const view=new PerspectiveCamera(60,.8,.1,50);
 const aim=new Vector3(),normal=new Vector3();
 const standins=new Map();
 let body,lag=1;
 function clear(){
  if(mirror.material.map){
   mirror.material.map=null;mirror.material.color.setHex(0xa0b5c6);mirror.material.needsUpdate=true;
  }
 }
 function tick(dt,active){
  const {quality,phase,phone}=state.scene;
  room.visible=active&&room.position.distanceToSquared(camera.position)<55**2;
  lag+=dt;
  if(!room.visible||phase!=='PATROL'||phone||quality==='low'||
   camera.position.distanceToSquared(mirror.getWorldPosition(aim))>25){
   clear();return;
  }
  if(lag<(quality==='high'?.09:.16))return;
  camera.getWorldDirection(aim);
  mirror.getWorldDirection(normal);
  if(aim.dot(normal)>-.28||!reflectEye(view,mirror,camera.position))return;
  const outfit=state.player.outfit;
  if(!standins.has(outfit)){
   const avatar=new CharacterAdapter({role:outfit});
   standins.set(outfit,avatar);avatar.root.visible=false;scene.add(avatar.root);
  }
  const avatar=standins.get(outfit);
  avatar.root.position.copy(player);avatar.root.rotation.y=Math.atan2(aim.x,aim.z);
  avatar.root.scale.y=state.scene.crouched?.74:1;
  avatar.update(Math.min(lag,.16),state.player.speed);
  body??=scene.getObjectByName('Local first person');
  const shown=body?.visible;
  try{
   if(body)body.visible=false;
   avatar.root.visible=true;lag=0;
   if(mirrorFrame(view,mirror))mirror.material.color.setHex(0xffffff);
  }finally{
   if(body)body.visible=shown;
   avatar.root.visible=false;
  }
 }
 return {tick,dispose(){
  clear();discard(room);
  for(const avatar of standins.values())avatar.dispose();
 }};
}
