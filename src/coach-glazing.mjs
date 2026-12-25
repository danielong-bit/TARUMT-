// Shared, genuinely transparent tinted automotive laminate. Fresnel opacity is
// stronger only on grazing rays, so the cabin remains visible head-on.
import {skyReflection} from './campus-materials.mjs';
export function coachExteriorGlass(T,{front=false}={}){
 const m=new T.MeshPhysicalMaterial({name:front?'Coach / curved laminated windshield':'Coach / tinted side glazing',
  vertexColors:front,color:front?0x96b3c1:0x33556f,transparent:true,opacity:front?.38:.43,depthWrite:false,
  roughness:.15,metalness:.04,clearcoat:.62,clearcoatRoughness:.17,envMap:skyReflection(T),envMapIntensity:.52,
  side:T.DoubleSide,forceSinglePass:true});
 m.customProgramCacheKey=()=> 'coach-glass-fresnel-v1';
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float coachGlassFresnel = pow(1.0-clamp(abs(dot(normal,normalize(vViewPosition))),0.0,1.0),3.0);
   diffuseColor.a += (1.0-diffuseColor.a)*coachGlassFresnel*.42;
   #include <opaque_fragment>`);
 };
 return m;
}
