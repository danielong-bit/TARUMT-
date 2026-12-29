import {lane} from '../lane.mjs';
import {distanceToLine} from './perimeter.mjs';

export function* curbs(roads,level,face){
 const lines=roads.map(([kind,pts,w,id])=>{
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;const pad=w/2+.65;
  for(const [x,z] of pts){if(x<l)l=x;if(x>r)r=x;if(z<t)t=z;if(z>b)b=z;}
  return {kind,pts,w,id,r:pad,left:l-pad,right:r+pad,top:t-pad,bottom:b+pad};
 });
 for(const road of lines){
  yield;const {kind,pts,w,id}=road;
  if(kind!=='road'||w<4.8||/parking|gate1-apron|dropoff|bus-loop/.test(id))continue;
  const line=lane(pts);if(!line)continue;
  const count=Math.ceil(line.length/1.28);
  for(const side of [-1,1]){
   let prev;
   for(let i=0;i<=count;i++){
    const {x,z,dx,dz}=line.at(line.length*i/count,side*w*.5,1);
    if(lines.some(l=>l!==road&&x>l.left&&x<l.right&&z>l.top&&z<l.bottom&&distanceToLine(x,z,l.pts)<l.r)){prev=null;continue;}
    const edge=(u,h)=>{const X=x+u*dz*side,Z=z-u*dx*side;return [X,level(X,Z)+h,Z];};
    const a=edge(-.03,-.1),b=edge(-.03,.135),c=edge(.23,.135),d=edge(.23,-.1);
    if(prev&&Math.hypot(prev.b[0]-x,prev.b[2]-z)<2.4){
     face(prev.a,a,b,prev.b,'#686963');face(prev.b,b,c,prev.c,i%5?'#dedaca':'#ccc9be');face(prev.c,c,d,prev.d,'#a3a396');
    }
    prev={a,b,c,d};
   }
  }
 }
}
export function terrainMaterial(T,map,cityGlow={value:0}){
 const mat=new T.MeshLambertMaterial({map,toneMapped:false});
 mat.customProgramCacheKey=()=>'overview-terrain-v1';
 mat.onBeforeCompile=s=>{
  s.uniforms.cityGlow=cityGlow;
  s.vertexShader='varying vec2 streetUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreetUV=position.xz;');
  s.fragmentShader='uniform float cityGlow;varying vec2 streetUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float exterior=1.-diffuseColor.a;vec2 px=streetUV*19.;float strength=1.-smoothstep(.28,1.25,length(fwidth(px)));
   vec3 rgb=diffuseColor.rgb;float pavement=1.-smoothstep(.025,.085,max(abs(rgb.g-rgb.r),abs(rgb.g-rgb.b)));
   vec3 p3=fract(floor(px).xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);
   diffuseColor.rgb*=1.+(fract((p3.x+p3.y)*p3.z)-.5)*.43*pavement*strength;`)
   .replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,exterior*(1.-cityGlow*.68));\n#endif');
 };
 return mat;
}
export function districtMaterial(T,cityGlow={value:0}){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 mat.customProgramCacheKey=()=>'overview-district-v1';
 mat.onBeforeCompile=s=>{
  s.uniforms.cityGlow=cityGlow;
  s.vertexShader='attribute float nightNear;varying float vNightNear;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNightNear=nightNear;');
  s.fragmentShader='uniform float cityGlow;varying float vNightNear;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`vec3 Ncity=normal*mat3(viewMatrix);
   if(cityGlow>0. && abs(Ncity.y)<.2){
    vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);vec2 g=vec2(dot(wp.xz,vec2(Ncity.z,-Ncity.x))*.42,wp.y*.59),ap=abs(fract(g)-.5);
    float idx=fract(52.982*fract(dot(floor(g),vec2(.06711,.00584))));
    outgoingLight+=cityGlow*vNightNear*step(.71,idx)*(1.-smoothstep(.16,.34,max(ap.x,ap.y)))*mix(vec3(.37,.216,.093),vec3(.16,.26,.38),step(.935,idx));
   }
   #include <opaque_fragment>`)
   .replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.76-.56*cityGlow);\n#endif');
 };
 return mat;
}
