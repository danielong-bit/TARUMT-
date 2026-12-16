// Trilinear six-lobe ambient cube. Texture X/Z are world-grid X/Z, and
// texture Y packs height within [timeline][site][signed axis] slabs.
export function createVolume(T,data,gain){
  const {volumes,lobes,dirScale}=data;
  const [gate,bayu]=volumes;
  if(gate.size[1]!==bayu.size[1]||gate.step.some((x,i)=>x!==bayu.step[i]))
    throw Error('Directional grids must share their height count and cell pitch');
  const w=Math.max(gate.size[0],bayu.size[0]),h=gate.size[1]*24,d=Math.max(gate.size[2],bayu.size[2]);
  const src=atob(lobes),pixels=new Uint8Array(w*h*d*4);
  let cursor=0;
  for(let era=0;era<2;era++)for(let site=0;site<2;site++){
    const {size:[nx,ny,nz]}=volumes[site];
    for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)
      for(let lobe=0;lobe<6;lobe++){
        const yy=y+ny*((era*2+site)*6+lobe),j=4*(x+w*(yy+h*z));
        for(let c=0;c<4;c++)pixels[j+c]=src.charCodeAt(cursor++);
      }
  }
  if(cursor!==src.length)throw Error('Invalid directional volume length');
  const texture=new T.Data3DTexture(pixels,w,h,d);
  texture.magFilter=texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
  texture.name='Gate 1 + Bayu Walk · signed diffuse volume';
  texture.needsUpdate=true;
  const vector=a=>({value:new T.Vector3(...a)});
  const uniforms={
    uWalkVolume:{value:texture},
    uWalkVolGate:vector(gate.origin),uWalkVolBayu:vector(bayu.origin),
    uWalkVolSizeA:vector(gate.size),uWalkVolSizeB:vector(bayu.size),
    uWalkVolStep:vector(gate.step),uWalkVolAtlas:vector([w,h,d]),
    uWalkVolEnergy:{value:Math.PI*gain*dirScale}
  };
  return {texture,uniforms};
}
export const volumeHeader=`
uniform sampler3D uWalkVolume;
uniform vec3 uWalkVolGate, uWalkVolBayu;
uniform vec3 uWalkVolSizeA, uWalkVolSizeB;
uniform vec3 uWalkVolStep, uWalkVolAtlas;
uniform float uWalkVolEnergy;

vec4 walkFace(vec3 cell, float lobe, float phase) {
  vec3 uv = (cell+vec3(0.5,lobe*uWalkVolSizeA.y+0.5,0.5)) / uWalkVolAtlas;
  if (phase <= 0.0) return textureLod(uWalkVolume,uv,0.0);
  vec3 shifted = uv + vec3(0.0,0.5,0.0);
  if (phase >= 1.0) return textureLod(uWalkVolume,shifted,0.0);
  return mix(textureLod(uWalkVolume,uv,0.0),textureLod(uWalkVolume,shifted,0.0),phase);
}
// Each face holds a cosine-weighted irradiance lobe for its axis. Signed,
// squared-normal weights sum to one; axis-aligned faces need only one lookup.
vec4 walkDirectional(vec3 cell, vec3 n, float phase) {
  vec3 weight = n*n;
  vec4 light = vec4(0.0);
  if(weight.x > 0.00001)light += weight.x * walkFace(cell,n.x>=0.0 ? 0.0 : 1.0,phase);
  if(weight.y > 0.00001)light += weight.y * walkFace(cell,n.y>=0.0 ? 2.0 : 3.0,phase);
  if(weight.z > 0.00001)light += weight.z * walkFace(cell,n.z>=0.0 ? 4.0 : 5.0,phase);
  return light;
}
`;
export const volumeCode=`
#if defined( RE_IndirectDiffuse )
  bool walkSiteA = courtyardWorld.z >= uWalkVolGate.z;
  vec3 walkOrigin = walkSiteA ? uWalkVolGate : uWalkVolBayu;
  vec3 walkLimit = (walkSiteA ? uWalkVolSizeA : uWalkVolSizeB) - 1.0;
  vec3 walkLocal = courtyardWorld - walkOrigin;
  vec3 walkUpper = walkLimit * uWalkVolStep - walkLocal;
  vec2 walkBorder = min(walkLocal.xz,walkUpper.xz);
  float walkMargin = min(min(walkBorder.x,walkBorder.y),walkUpper.y);
  if (walkMargin > 0.0 && courtyardWorld.y >= -0.06) {
    vec3 walkN = normalize(geometryNormal * mat3(viewMatrix));
    // Bias towards the illuminated side of the surface. Clamp each local
    // axis before addressing the atlas so adjacent lobe slabs never bleed.
    vec3 walkCell = clamp((walkLocal+0.12*walkN)/uWalkVolStep,vec3(0.0),walkLimit);
    if(!walkSiteA)walkCell.y += 6.0*uWalkVolSizeA.y;
    vec4 walkV = walkDirectional(walkCell,walkN,uCourtyardBlend);
    // Inactive probes are zero RGBA. Divide by filtered validity; fade back
    // to the original campus grid if there are too few valid neighbours.
    float walkWeight = 0.76*smoothstep(0.0,1.6,walkMargin)*smoothstep(0.05,0.64,walkV.a);
    vec3 walkGrid = mix(courtyardA,courtyardB,uCourtyardBlend)*uCourtyardEnergy;
    vec3 walkIndirect = walkV.rgb * (uWalkVolEnergy/max(walkV.a,0.0001));
    irradiance += walkWeight*(walkIndirect-walkGrid);
  }
#endif
`;
