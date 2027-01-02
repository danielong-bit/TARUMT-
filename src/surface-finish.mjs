// @ts-check
import {fragmentOnlyHooks} from './cinematic.mjs';
// One linear texture fetch per finish. RG stores wrapped height gradients,
// B roughness variation, A contact darkening in the recessed joints.
/** @type {[RegExp,number,number,number][]} */
const specs=[
 [/^(?:Teaching \/ brick|Arrival . brick and tile|brick|Gate 1 rear pier brick|Block B · orange clay|Library retaining brick)$/i,.50,.85,2],
 [/cement and powder coat|plaster$|painted render|Unpainted cast concrete|^cement$|^Cast concrete$|^street curb|^gate curb|walkway curb/i,.34,.86,1.5],
 [/asphalt|grade-matched paving|drop-off paving|^walk tile$|Library ceramic pavers|^Block L \/ pavers$/i,.41,.88,1.8],
 [/heat-tinted curtain wall|brushed (?:grey alloy|metal)|galvanized|galvanised|smoked window lights|^Infill \/ transom|shaded glazing|upper blue glass/i,.06,.26,.85]
];

export function finishPixels(kind){
 const n=512,height=new Uint8Array(n*n),out=new Uint8ClampedArray(n*n*4);
 let seed=47+kind;
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=(seed>>>24)-128;
  const joint=kind===0&&((y&15)<2||((x+((y&16)*2))&63)<2);
  const h=kind===3?Math.sin(y*1.57)*6:noise*(kind===2?.22:.105);
  height[i]=128+h-(joint?59:0);
  out[4*i+2]=kind===3?218+noise*.08:joint?255:244+noise*.086;
  out[4*i+3]=joint?215:255;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x;
  out[4*i]=128+(height[y*n+((x+511)&511)]-height[y*n+((x+1)&511)])*1.42;
  out[4*i+1]=128+(height[((y+511)&511)*n+x]-height[((y+1)&511)*n+x])*1.42;
 }
 return out;
}
function makeMap(T,index,lite){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=512;
 canvas.getContext('2d').putImageData(new ImageData(finishPixels(index),512,512),0,0);
 const texture=new T.CanvasTexture(canvas);
 texture.name='KL / '+['brick','render','aggregate','brushed'][index];
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.colorSpace=T.NoColorSpace;
 texture.flipY=false;texture.anisotropy=lite?1:2;
 texture.minFilter=T.LinearMipmapLinearFilter;
 return texture;
}
const detail=`
 vec3 klN=normalize(normal*mat3(viewMatrix));
 vec3 klP=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 klAbs=abs(klN);
 vec3 klU=klAbs.y>.7?vec3(1.,0.,0.):klAbs.x>klAbs.z?vec3(0.,0.,1.):vec3(1.,0.,0.);
 vec3 klV=klAbs.y>.7?vec3(0.,0.,1.):vec3(0.,1.,0.);
 vec2 klUV=vec2(dot(klU,klP),dot(klV,klP))*klTile.x;
 float klPower=1.-smoothstep(64.,676.,dot(vViewPosition,vViewPosition));
 if(klPower>0.){
  vec4 surface=texture2D(klSurface,klUV);
  vec2 bump=(surface.rg*2.-1.)*klTile.y*klPower;
  normal=normalize(normal+mat3(viewMatrix)*(klU*bump.x+klV*bump.y));
  roughnessFactor*=mix(1.,surface.b,klPower);
  diffuseColor.rgb*=mix(1.,surface.a,klPower);
 }`;

export function campusSurfaces(T,scene,lite){
 const maps=[],materials=new Map(),regular=[],seen=new Set();
 let active=false;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material;
  if(!(m?.isMeshStandardMaterial||m?.isMeshLambertMaterial)||seen.has(m))return;
  const fragmentOnly=m.onBeforeCompile===T.Material.prototype.onBeforeCompile||fragmentOnlyHooks.has(m.onBeforeCompile);
  seen.add(m);
  // A scene environment normally enables two filtered IBL lookups on every
  // fragment, even on grass and matte render. Keep that cost to reflectors.
  const reflective=m.envMap||m.metalness>.15||
   /asphalt|paver|paving|kerb|curb|terracotta setts|galvan|glass|metal|window|transom|glaz|walk tile/i.test(m.name);
  if(reflective&&!m.envMap&&m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial){
   // The hemisphere already provides diffuse irradiance. Keep the specular
   // sample and avoid a second filtered lookup on reflective pavement.
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>key+'|kl-spec';
   m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    // Three uses the scene intensity for implicit environment maps. Apply
    // the wet surface multiplier separately and skip dry, matte pavement.
    shader.uniforms.klSpecular={get value(){return m.envMapIntensity;}};
    const indirect=T.ShaderChunk.lights_fragment_maps
     .replace(/iblIrradiance\s*\+=\s*getIBLIrradiance\([^;]+;/g,'')
     .replace('radiance += getIBLRadiance(', 'if(roughness<.65||metalness>.14) radiance += klSpecular*getIBLRadiance(');
    shader.fragmentShader='uniform float klSpecular;\n'+
     shader.fragmentShader.replace('#include <lights_fragment_maps>',indirect);
   };
  }else if(!reflective){
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>key+'|matte';
   m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    const flat='#undef USE_ENVMAP\n#undef ENVMAP_TYPE_CUBE_UV\n';
    shader.vertexShader=flat+shader.vertexShader;
    shader.fragmentShader=flat+shader.fragmentShader;
   };
  }
  if(fragmentOnly)fragmentOnlyHooks.add(m.onBeforeCompile);
  if(!m.isMeshStandardMaterial)return;
  if(m.normalMap||m.envMap){
   materials.set(m,null);
   regular.push([m,m.normalMap,m.envMap]);
   return;
  }
  if(m.transparent&&!m.userData.phaseWasOpaque&&!/glass|glaz|transom/i.test(m.name))return;
  const i=specs.findIndex(([pattern])=>pattern.test(m.name));
  if(i<0)return;
  const [,scale,roughness,size]=specs[i];
  const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
  const tile=new T.Vector2(1/size,scale);
  m.roughness=roughness;
  if(i===3)m.metalness=/glass|window|glaz|transom|curtain wall/i.test(m.name)?.085:.58;
  materials.set(m,{i,previous,key,fragmentOnly,bump:m.bumpMap,compile(shader,renderer){
   previous.call(this,shader,renderer);
   shader.uniforms.klSurface={value:maps[i]};
   shader.uniforms.klTile={value:tile};
   const at='#include <normal_fragment_maps>';
   shader.fragmentShader='uniform sampler2D klSurface;uniform vec2 klTile;\n'+
    shader.fragmentShader.replace(at,at+'\n'+detail);
  }});
 });
 function prepare(i){maps[i]??=makeMap(T,i,lite);}
 function quality(on){
  if(on)for(let i=0;i<4;i++)prepare(i);
  if(on!==active){
   for(const [m,entry] of materials){
    if(!entry)continue;
    // Replace the older multi-tap greyscale bump layer, never stack both.
    m.bumpMap=on?null:entry.bump;
    m.onBeforeCompile=on?entry.compile:entry.previous;
    if(entry.fragmentOnly)fragmentOnlyHooks.add(m.onBeforeCompile);
    m.customProgramCacheKey=()=>entry.key+(on?'|kl-finish':'');
    m.needsUpdate=true;
   }
   active=on;
  }
  for(const [m,normal,env] of regular){
   if(m.normalMap===(on?normal:null)&&m.envMap===(on?env:null))continue;
   m.normalMap=on?normal:null;m.envMap=on?env:null;m.needsUpdate=true;
  }
 }
 return {prepare,quality,maps,dispose(){for(const m of maps)m?.dispose();materials.clear();regular.length=0;}};
}
