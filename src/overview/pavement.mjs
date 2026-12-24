import {lane} from '../lane.mjs';
import {distanceToLine} from './perimeter.mjs';

// Preserve openings where pedestrian paths, driveways and side streets meet.
export function* curbs(roads,level,face){
 const lines=roads.map(([kind,pts,w,id])=>{
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),r=w/2+.65;
  return {kind,pts,w,id,r,left:Math.min(...xs)-r,right:Math.max(...xs)+r,
   top:Math.min(...zs)-r,bottom:Math.max(...zs)+r};
 });
 for(const road of lines){
  yield;
  const {kind,pts,w,id}=road;
  if(kind!=='road'||w<4.8||/parking|gate1-apron|dropoff|bus-loop/.test(id))continue;
  const line=lane(pts);
  if(!line)continue;
  const count=Math.ceil(line.length/1.28);
  for(const side of [-1,1]){
   let prev;
   for(let i=0;i<=count;i++){
    const {x,z,dx,dz}=line.at(line.length*i/count,side*w*.5,1);
    if(lines.some(l=>l!==road&&x>l.left&&x<l.right&&z>l.top&&z<l.bottom&&distanceToLine(x,z,l.pts)<l.r)){
     prev=null;continue;
    }
    const edge=(u,h)=>{
     const X=x+u*dz*side,Z=z-u*dx*side;
     return [X,level(X,Z)+h,Z];
    };
    const a=edge(-.03,-.1),b=edge(-.03,.135),c=edge(.23,.135),d=edge(.23,-.1);
    if(prev&&Math.hypot(prev.b[0]-x,prev.b[2]-z)<2.4){
     face(prev.a,a,b,prev.b,'#686963');
     face(prev.b,b,c,prev.c,i%5?'#dedaca':'#ccc9be');
     face(prev.c,c,d,prev.d,'#a3a396');
    }
    prev={a,b,c,d};
   }
  }
 }
}

// Keep fine aggregate in world space. Fade before it aliases at map scale.
// Terrain alpha carries the exterior haze mask, independently of distance fog.
export function terrainMaterial(T,map,cityGlow={value:0}){
 const mat=new T.MeshLambertMaterial({map,toneMapped:false});
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 streetUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nstreetUV=position.xz;');
  shader.uniforms.cityGlow=cityGlow;
  shader.fragmentShader='uniform float cityGlow;varying vec2 streetUV;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float exterior=1.-diffuseColor.a;
   vec2 px=streetUV*19.;
   float strength=1.-smoothstep(.28,1.25,length(fwidth(px)));
   vec3 rgb=diffuseColor.rgb;
   float pavement=1.-smoothstep(.025,.085,max(abs(rgb.g-rgb.r),abs(rgb.g-rgb.b)));
   vec3 p3=fract(floor(px).xyx*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   float grit=fract((p3.x+p3.y)*p3.z)-.5;
   diffuseColor.rgb*=1.+grit*.43*pavement*strength;
  `).replace('#include <fog_fragment>',`
   #include <fog_fragment>
   #ifdef USE_FOG
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,exterior*(1.-cityGlow*.68));
   #endif
  `);
 };
 return mat;
}

export function districtMaterial(T,cityGlow={value:0}){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.cityGlow=cityGlow;
  shader.vertexShader='attribute float nightNear;varying float vNightNear;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNightNear=nightNear;');
  shader.fragmentShader='uniform float cityGlow;varying float vNightNear;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 Ncity=normal*mat3(viewMatrix);
   if(cityGlow>0. && abs(Ncity.y)<.2){
    vec3 worldPos=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec2 grid=vec2(dot(worldPos.xz,vec2(Ncity.z,-Ncity.x))*.42,worldPos.y*.59);
    vec2 aperture=abs(fract(grid)-.5);
    float index=fract(52.982*fract(dot(floor(grid),vec2(.06711,.00584))));
    float light=step(.71,index)*(1.-smoothstep(.16,.34,max(aperture.x,aperture.y)));
    outgoingLight+=cityGlow*vNightNear*light*mix(vec3(.37,.216,.093),vec3(.16,.26,.38),step(.935,index));
   }
   #include <opaque_fragment>
  `).replace('#include <fog_fragment>',`
   #include <fog_fragment>
   #ifdef USE_FOG
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.76-.56*cityGlow);
   #endif
  `);
 };
 return mat;
}
