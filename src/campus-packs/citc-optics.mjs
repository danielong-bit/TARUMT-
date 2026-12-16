// These are the modeled skylight dimensions, not site measurements.
export const SKY=Object.freeze({lo:-4.214,hi:6.994,b:-16.82,f:15.5,base:8.923,rise:.877,bays:11});
export const roofAt=t=>SKY.base+SKY.rise*Math.sin(Math.PI*t);
// Approximate reflected sky aperture in the already-modeled atrium geometry.
// No new pass, panorama, dynamic texture or global exposure.
export const reflection=[
 'vec3 wi=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
 'vec3 rr=vec3(-wi.z,wi.y,wi.x);',
 'float inv=1./max(.10,rr.y);',
 'vec2 gate=vCitcTile.xz+rr.xz*((3.56-vCitcTile.y)*inv);',
 'float gap=(1.-smoothstep(4.12,4.35,abs(gate.x-.65)))*smoothstep(-11.9,-11.55,gate.y)*(1.-smoothstep(12.12,12.46,gate.y));',
 'gap=mix(gap,1.,smoothstep(3.35,3.56,vCitcTile.y));',
 'vec2 hit=vCitcTile.xz+rr.xz*((9.243-vCitcTile.y)*inv);',
 'float ht=8.923+.877*sin(3.14159265*clamp((hit.x+4.214)/11.208,0.,1.));',
 'hit=vCitcTile.xz+rr.xz*((ht-vCitcTile.y)*inv);',
 'vec2 cell=(hit+vec2(4.214,16.82))/vec2(1.868,2.93818);',
 'float aperture=smoothstep(-4.214,-3.734,hit.x)*(1.-smoothstep(6.514,6.994,hit.x))*smoothstep(-16.82,-16.26,hit.y)*(1.-smoothstep(14.94,15.5,hit.y));',
 'vec2 ribs=abs(fract(cell+.5)-.5),soft=min(vec2(.24),vec2(.065)+fwidth(cell)*1.25);',
 'float rib=min(smoothstep(.023,soft.x,ribs.x),smoothstep(.023,soft.y,ribs.y));',
 'float fres=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.15);',
 'outgoingLight+=vec3(.115,.166,.21)*(.28+.72*rib)*gap*aperture*smoothstep(.09,.29,rr.y)*(.26+.74*fres);',
].join('\n');

export function citcGlass(T){
 const m=new T.MeshStandardMaterial({name:'CITC · lightly tinted partition glass',roughness:.22,
  metalness:.035,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.158,
  color:0xb2ceca,forceSinglePass:true,vertexColors:true});
 m.customProgramCacheKey=()=> 'citc-glass-edge-1';
 m.onBeforeCompile=s=>{
   const k='#include <opaque_fragment>';
   s.fragmentShader=s.fragmentShader.replace(k,[
    'vec3 cgV=normalize(vViewPosition);',
    'float cgF=pow(1.-clamp(abs(dot(cgV,normal)),0.,1.),4.4);',
    'vec3 cgR=inverseTransformDirection(reflect(-cgV,normal),viewMatrix);',
    'vec3 cgSky=mix(vec3(.054,.077,.079),vec3(.23,.32,.38),smoothstep(-.17,.74,cgR.y));',
    'outgoingLight=mix(outgoingLight,cgSky,.16+.49*cgF);',
    'diffuseColor.a+=(1.-diffuseColor.a)*.46*cgF;',k
   ].join('\n'));
 };
 return m;
}
