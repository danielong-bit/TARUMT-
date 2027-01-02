import {SpotLight,Vector3} from 'three';
import {phoneAnomalyEvents as phone} from './contracts.mjs';
import {installFestival} from './festival.mjs';
import {installRain} from './rain.mjs';
import {afterHours} from './afterHours.mjs';
import {installToilet} from './toiletMirror.mjs';
import {near} from './atmosphereArt.mjs';

export function createTorch(scene){
 // Keep one fixed light count and animate its power. Never invalidate campus
 // shaders by adding/removing spot lights each time the torch is tapped.
 const torch=new SpotLight(0xfff6d9,0,16,.38,.54,1.35);
 torch.name='Campus phone · flashlight';
 torch.castShadow=false;scene.add(torch,torch.target);
 return torch;
}

export function installAtmosphere(ctx){
 const {scene,state,camera,player}=ctx;
 const wash=ctx.point('toilet'),aim=new Vector3();
 const torch=ctx.torch??createTorch(scene);
 const env=state.scene;
 env.flashlight=!!env.flashlight;
 const off=state.on(phone.flashlight,value=>env.flashlight=!!value);
 const toggle=()=>state.emit(phone.flashlight,!env.flashlight);
 const festival=installFestival(ctx);
 let rain,night,room;
 function tick(dt,active){
  const late=env.machine==='night';
  if(active){
   if(late)night??=afterHours(ctx);
   if(env.machine==='rain')rain??=installRain(ctx);
   if(near(wash,player,50))room??=installToilet(ctx);
  }
  if(active&&(late||env.flashlight))
   ctx.action('torch',env.flashlight?'Lights Off':'Flashlight','KeyL',toggle,3);
  torch.intensity=active&&env.flashlight?34:0;
  if(torch.intensity){
   camera.getWorldDirection(aim);
   torch.position.copy(camera.position).addScaledVector(aim,.29);
   torch.position.y-=.09;
   torch.target.position.copy(camera.position).addScaledVector(aim,6);
  }
  festival.tick(dt,active);rain?.tick(dt,active);night?.tick(dt,active);room?.tick(dt,active);
 }
 return {tick,dispose(){
  off();torch.removeFromParent();torch.target.removeFromParent();torch.dispose();
  room?.dispose();night?.dispose();rain?.dispose();festival.dispose();
 }};
}
