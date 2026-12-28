const WET_AREAS = Object.freeze([
 [-22.2, 62, 5.4, 2.9], [-23, 68, 6.05, 2.76], [-21, 55, 4.5, 1.6], [-21, 49, 4, 1], [-5, 49, 5, 1.8],
 // The former (37,13) mask would now cover the fitted East sports court.
 [-40, 30, 6, 1.5], [-67, 53, 4, 1.6], [-100, 18, 4, 1.2], [1.35, 14.5, 6, 3], [-2.4, 6.15, 3.2, 1.45], [1.74, 18.4, 4.3, 1.1]
].map(Object.freeze));
function placeWater(grade, area, clearance, maxRelief = 0.045) {
 if (typeof grade != "function" || !Array.isArray(area) || area.length < 4) return null; const [x, z, w, d] = area;
 if (![x, z, w, d, clearance, maxRelief].every(Number.isFinite) || w <= 0 || d <= 0 || maxRelief < 0) return null; let high = -1 / 0, low = 1 / 0;
 for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) for (const b of [-0.5, -0.25, 0, 0.25, 0.5]) {
  const y = grade(x + a * w, z + b * d); if (!Number.isFinite(y)) return null; y > high && (high = y), y < low && (low = y);
 }
 return high - low <= maxRelief ? { x, z, w, d, y: high + clearance } : null;
}
// Zero-alpha, non-shadow-casting decals with depthWrite disabled have no
// rendered contribution. Exclude only the exact zero endpoint; any positive
// authored opacity remains visible. Preparation still warms their resources.
function updateWetPatchOpacity(meshes,opacity){
 for(const mesh of meshes){
  mesh.material.opacity=opacity;
  mesh.visible=opacity!==0;
 }
}
async function prepareWetPatchMaterials(meshes,prepare){
 const hidden=meshes.filter(mesh=>!mesh.visible);
 for(const mesh of hidden)mesh.visible=true;
 try{return await prepare();}
 finally{for(const mesh of hidden)mesh.visible=false;}
}
export { WET_AREAS, placeWater, updateWetPatchOpacity, prepareWetPatchMaterials };

// Match the soft-edged oval of the alpha mask. Ignore bridges and floors
// above the water even when their plan coordinates overlap.
export function wetFootfall(areas,p,opacity){
 if(!(opacity>.14))return false;
 return areas.some(({x,y,z,w,d})=>Math.abs(p.y-y)<.28&&
  ((p.x-x)/(.44*w))**2+((p.z-z)/(.44*d))**2<1);
}

// The two latest contacts share the existing puddle pass. Fade with the
// puddle's own alpha mask, without another render target or particle system.
export function footRipples(T){
 const a=new T.Vector3(0,0,1),b=new T.Vector3(0,0,1);
 let next=a;
 return {
  touch(p){next.set(p.x,p.z,0);next=next===a?b:a;},
  tick(dt){a.z=Math.min(1,a.z+dt/.64);b.z=Math.min(1,b.z+dt/.64);},
  patch(material){
   material.customProgramCacheKey=()=>'campus-foot-ripple-1';
   material.onBeforeCompile=shader=>{
    shader.uniforms.stepA={value:a};shader.uniforms.stepB={value:b};
    shader.vertexShader='varying vec2 waterXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nwaterXZ=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader=`
varying vec2 waterXZ;
uniform vec3 stepA,stepB;
float contactWave(vec3 hit){
 if(hit.z>=1.)return 0.;
 float radius=.035+.48*hit.z;
 float wave=abs(length(waterXZ-hit.xy)-radius);
 return (1.-smoothstep(.004,.027,wave))*(1.-hit.z)*(1.-hit.z);
}
`+shader.fragmentShader.replace('#include <opaque_fragment>',
     'outgoingLight+=vec3(.19,.24,.27)*(contactWave(stepA)+contactWave(stepB));\n#include <opaque_fragment>');
   };
  }
 };
}
