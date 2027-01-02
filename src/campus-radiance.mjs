// @ts-check
// The dome exists only while baking. 32px half-float faces are enough for
// rough campus surfaces. All four CubeUV layouts have identical dimensions.
const skies={
 rush:[0x80b7eb,0xffe3bb,0x795741,6],
 lunch:[0x719ed9,0xe7f0f6,0x785e49,8],
 rain:[0x586e89,0xb2c1cb,0x455567,1.1],
 night:[0x0b1936,0x465675,0x101321,.35]
};
export function radiancePreset(hour,rain,night){
 if(night>.5||hour<6||hour>=20)return 'night';
 if(rain>.35)return 'rain';
 return hour<10||hour>=17?'rush':'lunch';
}
export function bakeSky(T,renderer){
 const generator=new T.PMREMGenerator(renderer),studio=new T.Scene();
 const colors=['zenith','haze','earth'].map(()=>({value:new T.Color()}));
 const power={value:0};
 const shell=new T.Mesh(new T.SphereGeometry(5,20,10),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,toneMapped:false,
  uniforms:{zenith:colors[0],haze:colors[1],earth:colors[2],power},
  vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
   uniform vec3 zenith,haze,earth;
   uniform float power;
   void main(){
    vec3 d=normalize(ray);
    vec3 sky=mix(haze,zenith,smoothstep(0.,.86,d.y));
    float light=pow(max(dot(d,normalize(vec3(-.65,.68,.3))),0.),94.);
    vec3 rgb=mix(earth,sky,smoothstep(-.19,.05,d.y));
    gl_FragColor=vec4(rgb+vec3(1.,.87,.69)*light*power,1.);
   }`
 }));
 studio.add(shell);
 return {
  make(key){
   const preset=skies[key];
   colors.forEach((u,i)=>u.value.setHex(preset[i]));
   power.value=preset[3];
   const target=generator.fromScene(studio,0,.1,10,{size:32});
   target.texture.name='KL sky / '+key;
   return target;
  },
  dispose(){generator.dispose();shell.geometry.dispose();shell.material.dispose();}
 };
}

// Lossless RGBA16F output of bakeSky, stored in preset order. Decode during
// terrain generation. A missing decoder or invalid asset keeps live baking.
export async function decodeProbes(encoded){
 if(typeof DecompressionStream!=='function')return null;
 try{
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data=await new Response(stream).arrayBuffer();
  if(data.byteLength!==336*128*8*4)return null;
  return new Uint16Array(data);
 }catch{return null;}
}
export function cachedProbe(T,data,key){
 const index=Object.keys(skies).indexOf(key),size=336*128*4;
 const texture=new T.DataTexture(data.subarray(size*index,size*(index+1)),336,128,T.RGBAFormat,T.HalfFloatType);
 texture.mapping=T.CubeUVReflectionMapping;
 texture.colorSpace=T.LinearSRGBColorSpace;
 texture.magFilter=texture.minFilter=T.LinearFilter;
 texture.name='KL sky / '+key;
 texture.needsUpdate=true;
 return {texture,dispose:()=>texture.dispose()};
}
export function campusRadiance(T,renderer,scene,sun,hemi,software,probes=null){
 const cache=new Map();
 let baker,enabled=false,active=null,amount=0,next=0;
 const fill=new T.DirectionalLight(0xffdebb,.31);
 fill.castShadow=false;
 scene.add(fill);
 const clay=new T.Color(0xa87958),slate=new T.Color(0x536479),black=new T.Color(0x0c101d);
 const blue=new T.Color(0xb4cee5),gold=new T.Color(0xffddba);
 const rainFog=new T.Color(0x94a6b4),dayFog=new T.Color(0xd0dfed),dark=new T.Color(0x182441);
 const shadowSize=sun.shadow.mapSize.x;
 function select(key){
  active=key;
  scene.environment=cache.get(key)?.texture??null;
 }
 function clear(){
  amount=next=0;
  select(null);
  for(const target of cache.values())target.dispose();
  cache.clear();baker?.dispose();baker=null;
 }
 function bake(key){
  if(!enabled||cache.has(key)||renderer.getContext().isContextLost())return;
  try{
   if(probes)cache.set(key,cachedProbe(T,probes,key));
   else{
    baker??=bakeSky(T,renderer);
    cache.set(key,baker.make(key));
   }
   if(!active)select(key);
   if(cache.size===4){baker?.dispose();baker=null;}
  }catch{
   enabled=false;clear();
  }
 }
 function quality(mode){
  enabled=!software&&mode!=='low'&&renderer.extensions.has('EXT_color_buffer_float');
  if(!enabled)clear();
  const mapSize=mode==='low'?Math.min(shadowSize,768):shadowSize;
  const shadow=sun.shadow;
  if(shadow.mapSize.x!==mapSize){
   shadow.map?.dispose();shadow.map=null;
   shadow.mapSize.set(mapSize,mapSize);shadow.needsUpdate=true;
  }
 }
 function update(hour,wx,dt,airborne,preparing){
  const rain=wx?.rain??0,night=wx?.night??0;
  const desired=radiancePreset(hour,rain,night);
  if(enabled&&!active)bake(desired);
  // Refill the small cache after a restored WebGL context or a return
  // from Low. Never bake a map on the actual time-selection event.
  if(enabled&&!preparing&&cache.size<4&&active&&++next%24===0){
   for(const key in skies)if(!cache.has(key)){bake(key);break;}
  }
  if(enabled&&active){
   const change=desired!==active&&cache.has(desired);
   const goal=change?0:(.125+.17*rain+.09*night);
   amount=preparing?goal:amount+(goal-amount)*(1-Math.exp(-dt*9));
   if(change&&amount<.012)select(desired);
   scene.environmentIntensity=amount;
  }
  hemi.groundColor.lerp(clay,.32).lerp(slate,.84*rain).lerp(black,.96*night);
  fill.color.copy(gold).lerp(blue,Math.max(rain,night));
  fill.intensity=.32-.06*rain-.265*night;
  fill.position.subVectors(sun.target.position,sun.position);
  fill.position.y=-Math.max(12,Math.abs(fill.position.y)*.52);
  scene.fog.color.lerp(dayFog,.1).lerp(rainFog,rain*.37).lerp(dark,night*.6);
  scene.fog.density+=.00024+.00042*rain+.0039*night;
  const c=sun.shadow.camera,radius=airborne?62:48;
  if(c.right!==radius){
   Object.assign(c,{left:-radius,right:radius,top:radius,bottom:-radius});
   c.updateProjectionMatrix();sun.shadow.needsUpdate=true;
  }
 }
 return {quality,update,bake,clear,
  dispose(){clear();fill.removeFromParent();fill.dispose();}
 };
}
