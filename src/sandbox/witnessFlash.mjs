import {AdditiveBlending,DataTexture,LinearFilter,Sprite,SpriteMaterial} from 'three';

// One depth-tested LED and lens flare, transferred to the selected photographer.
// No point light, shadow map, post-process, or full-screen white frame.
function flare(){
 const size=64,pixels=new Uint8Array(size*size*4);
 for(let i=0;i<size*size;i++){
  const x=(i%size+.5)/32-1,y=(Math.floor(i/size)+.5)/32-1;
  const r=Math.hypot(x,y),beam=Math.exp(-Math.min(Math.abs(x),Math.abs(y))*45);
  const alpha=Math.min(1,Math.exp(-r*6)*1.6+Math.exp(-r*r*140)+beam*Math.max(0,1-r)**3*.66);
  pixels.set([224,243,255,Math.round(alpha*255)],4*i);
 }
 const map=new DataTexture(pixels,size,size);
 map.magFilter=map.minFilter=LinearFilter;map.needsUpdate=true;
 return map;
}
export function witnessFlash(students,scene){
 const map=flare();
 const light=new Sprite(new SpriteMaterial({map,blending:AdditiveBlending,
  depthWrite:false,transparent:true,toneMapped:false,fog:false}));
 light.name='Witness phone flash';
 light.position.set(-.019,.058,.025);
 light.renderOrder=5;
 let age=0,hold=false;
 function fire(observer){
  const phone=students.find(s=>s.actor.root===observer)?.device??observer.getObjectByName?.('Walkway witness phone');
  if(!phone||scene.reduceMotion||scene.phone||!scene.walking)return;
  phone.add(light);
  age=0;hold=true;
  light.scale.setScalar(1.08);light.material.opacity=1;
 }
 function tick(dt){
  if(!light.parent)return;
  if(scene.reduceMotion||scene.phone||!scene.walking)return light.removeFromParent();
  // The shot completes after the main render. Hold the peak for the next draw.
  if(hold){hold=false;return;}
  age+=dt;
  if(age>=.23){light.removeFromParent();return;}
  const fade=(1-age/.23)**2;
  light.scale.setScalar(.28+.8*fade);
  light.material.opacity=fade;
 }
 return {fire,tick,dispose(){light.removeFromParent();light.material.dispose();map.dispose();}};
}
