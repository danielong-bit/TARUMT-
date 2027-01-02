import { lcg, makeTex, clamp255 } from './pack-util.mjs';

const textures=new WeakMap();
// Red: cut grass. Green: laterite aggregate. Blue/alpha: independently
// tiled masks for soil exposure and variations in moisture.
export function lawnAtlas(T){
 if(textures.has(T))return textures.get(T);
 const random=lcg(3419), bytes=new Uint8Array(256*256*4);
 const cells=Uint8Array.from({length:256*256},()=>random()*256);
 function sample(x,y,scale){
  const n=256/scale, ix=x/scale|0, iy=y/scale|0;
  const i=(ix+1)%n, j=(iy+1)%n, u=x/scale-ix,v=y/scale-iy;
  const a=u*u*(3-2*u),b=v*v*(3-2*v);
  return (cells[ix+iy*n]*(1-a)+cells[i+iy*n]*a)*(1-b)
   +(cells[ix+j*n]*(1-a)+cells[i+j*n]*a)*b;
 }
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const k=(x+y*256)*4,tuft=sample(x,y,4),grit=random();
  bytes[k]=clamp255(46+tuft*.28+random()*89);
  bytes[k+1]=clamp255(24+tuft*.21+grit*136+(grit>.95?68:0));
  bytes[k+2]=sample(x,y,32)*.48+sample(x,y,16)*.28+tuft*.16+random()*20;
  bytes[k+3]=sample(x,y,64)*.65+sample(x,y,8)*.35;
 }
 for(let i=0;i<8600;i++){
  const x=random()*256,y=random()*256,dx=random()*2-1,lum=random()*153+46;
  for(let j=0;j<4;j++){
   const k=(((x+j*dx)&255)+((y+j)&255)*256)*4;
   bytes[k]=lum+j*10;
  }
 }
 const t=makeTex(T,bytes,256,256,{name:'Lawn / blades, laterite and wear'});
 textures.set(T,t);
 return t;
}

const splat=`
{
 float dist2=dot(vViewPosition,vViewPosition);
 if(dist2<2025.){
  vec2 field=cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz;
  vec4 grit=texture2D(uGroundCover,field*.63);
  vec2 cover=texture2D(uGroundCover,field*.061).ba;
  float dry=cover.x+.16*(grit.b-.5)+.16*(grit.g-.5);
  float soil=smoothstep(.57,.77,dry);
  vec3 blades=mix(vec3(.63,.91,.87),vec3(1.16,1.03,.80),cover.y)
    *(.58+.82*grit.r);
  vec3 earth=vec3(1.19,.64,.66)*(.54+.99*grit.g);
  vec3 layer=mix(blades,earth,soil);
  diffuseColor.rgb*=mix(layer,vec3(1.),smoothstep(196.,2025.,dist2));
 }
}`;
export function addLawnSplat(T,m){
 const previous=m.onBeforeCompile, key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'|campusDetail-lawn';
 m.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms.uGroundCover={value:lawnAtlas(T)};
  const stage='#include <map_fragment>';
  shader.fragmentShader='uniform sampler2D uGroundCover;\n'+shader.fragmentShader.replace(stage,stage+'\n'+splat);
 };
}
