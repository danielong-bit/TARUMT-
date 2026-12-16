// Optional spatial alternative to camera-local AmbientLight, for Three r185.
// Install after batching, before the first render. Do NOT use both fills together.
const marker='#include <lights_fragment_begin>';
const declarations=`
uniform sampler2D uCourtyardProbes;
uniform vec4 uCourtyardBounds;
uniform vec2 uCourtyardSize;
uniform float uCourtyardBlend;
uniform float uCourtyardEnergy;
`;
const fragment=`
#if defined( RE_IndirectDiffuse )
  // Use view-space geometryPosition from Three's lighting chunk. Reconstructing
  // world position here also works on instances and batches without new varyings.
  vec3 courtyardWorld=((vec4(geometryPosition,1.0)-viewMatrix[3])*viewMatrix).xyz;
  vec2 courtyardUV=clamp((courtyardWorld.xz-uCourtyardBounds.xy)*uCourtyardBounds.zw,0.0,1.0);
  // Half-texel centres prevent filtering across the two stacked timeline grids.
  vec2 courtyardTC=(0.5+courtyardUV*(uCourtyardSize-1.0))/(uCourtyardSize*vec2(1.0,2.0));
  vec3 courtyardA=texture2D(uCourtyardProbes,courtyardTC).rgb;
  vec3 courtyardB=texture2D(uCourtyardProbes,courtyardTC+vec2(0.0,0.5)).rgb;
  irradiance+=mix(courtyardA,courtyardB,uCourtyardBlend)*uCourtyardEnergy;
#endif
`;

export function createSpatialFill(T,group,data,gain=.35) {
  const [nx,nz]=data.size,[x0,z0,x1,z1]=data.bounds;
  const atlas=new Uint8Array(nx*nz*8);
  const fields=[data.timelines.present.rgb,data.timelines.after.rgb];
  let scale=1e-6;
  for(const field of fields){
    if(field.length!==nx*nz*3)throw Error('Incorrect irradiance field size');
    for(const v of field)scale=Math.max(scale,v);
  }
  let j=0;
  for(const field of fields)for(let i=0;i<field.length;i+=3){
    for(let c=0;c<3;++c)atlas[j++]=Math.round(255*field[i+c]/scale);
    atlas[j++]=255;
  }
  const texture=new T.DataTexture(atlas,nx,nz*2,T.RGBAFormat,T.UnsignedByteType);
  texture.minFilter=texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=false;texture.flipY=false;
  texture.name='Two timeline diffuse probes'; texture.needsUpdate=true;
  const uniforms={
    uCourtyardProbes:{value:texture},uCourtyardBlend:{value:0},
    uCourtyardBounds:{value:new T.Vector4(x0,z0,1/(x1-x0),1/(z1-z0))},
    uCourtyardSize:{value:new T.Vector2(nx,nz)},
    uCourtyardEnergy:{value:Math.PI*scale*gain}
  };
  const saved=new Map();
  const patch=m=>{
    if(!m || saved.has(m) || !(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return;
    const previous=m.onBeforeCompile,cache=m.customProgramCacheKey,baseKey=cache.call(m);
    saved.set(m,{previous,cache});
    m.onBeforeCompile=function(shader,renderer) {
      previous.call(this,shader,renderer);
      if(!shader.fragmentShader.includes(marker))return;
      Object.assign(shader.uniforms,uniforms);
      shader.fragmentShader=declarations+shader.fragmentShader.replace(marker,marker+'\n'+fragment);
    };
    m.customProgramCacheKey=()=>baseKey+'|courtyard-irradiance-v1';
    m.needsUpdate=true;
  };
  group.traverse(o=>{
    if(!o.isMesh)return;
    if(Array.isArray(o.material))o.material.forEach(patch);else patch(o.material);
  });
  return {
    materialCount:saved.size,
    update(t){uniforms.uCourtyardBlend.value=Math.min(1,Math.max(0,t));},
    dispose(){
      for(const [m,{previous,cache}] of saved){
        m.onBeforeCompile=previous;m.customProgramCacheKey=cache;m.needsUpdate=true;
      }
      saved.clear();texture.dispose();
    }
  };
}
