// The parking lot is the physical terrain itself. Reuse its vertices/triangles
// so that the lots neither float as blocks nor exhaust the lane mesh budget.
import { tightenLotGrade } from './parking-fine-grade.mjs';
import { parkingMask, parkingShader, sampleParkingMask } from './parking-mask.mjs';
const textures=new WeakMap();
const inBox=(t,x,z,r)=>x>=t.x0-r&&x<=t.x1+r&&z>=t.z0-r&&z<=t.z1+r;
// Numeric work only. Both the terrain worker and the synchronous fallback
// use these exact vertices and the same shared-edge subdivision.
export function prepareParkingGround(data,profile){
 const mask=parkingMask(),p=data.position.slice(),idx=data.index,main=[];
 let marked=[];
 const nearLot=(x,z)=>sampleParkingMask(mask,x,z)||[[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]].some(([a,b])=>sampleParkingMask(mask,x+a,z+b));
 const near=new Uint8Array(p.length/3);
 for(let i=0;i<near.length;i++){
   const x=p[3*i],z=p[3*i+2];
   if(!mask.tiles.some(t=>inBox(t,x,z,6)))continue;
   near[i]=1;
   // The original soil is offset 32mm below the mover as road anti-fighting.
   // Lift only actual parking and its narrow softer margin to the walking
   // grade. No change to the collision field or the neighboring road system.
   const close=nearLot(x,z);
   if(close)p[3*i+1]=profile(x,z)+.001;
 }
 for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];(near[a]||near[b]||near[c]?marked:main).push(a,b,c);}
 if(!marked.length)return data;
 const refined=tightenLotGrade({...data,position:p},marked,(x,z)=>profile(x,z)+.001,nearLot,(x,z)=>sampleParkingMask(mask,x,z)||[[.55,0],[-.55,0],[0,.55],[0,-.55]].some(([a,b])=>sampleParkingMask(mask,x+a,z+b)),.020);marked=refined.indices;
 const index=new Uint32Array(main.length+marked.length);
 index.set(main);index.set(marked,main.length);
 return {...data,position:refined.position,uv:refined.uv,color:refined.color,index,
  parking:{mask,split:main.length,added:refined.added,small:idx instanceof Uint16Array}};
}

export function surfaceParkingGround(T,base,{split,mask,added,small}){
 const g=base.geometry,indices=g.index.array;
 base.userData.parkingGradeExtraFaces=added;
 // Share attribute buffers. Terrain is drawn exactly once:
 // either by the original soil, or by its local parking-aware material.
 const patchGeo=new T.BufferGeometry();for(const [key,attr] of Object.entries(g.attributes))patchGeo.setAttribute(key,attr);
 patchGeo.setIndex(new T.BufferAttribute(indices.subarray(split),1));
 // Keep a conservative shared bounds: these triangles are disjoint islands.
 patchGeo.boundingSphere=g.boundingSphere.clone();patchGeo.boundingBox=g.boundingBox.clone();
 g.setIndex(new T.BufferAttribute(small?new Uint16Array(indices.subarray(0,split)):indices.subarray(0,split),1));
 let tex=textures.get(T);if(!tex){
   tex=new T.DataTexture(mask.bytes,mask.width,mask.height,T.RedFormat,T.UnsignedByteType);
   tex.name='Official parking · coverage and bay paint';tex.unpackAlignment=1;tex.colorSpace=T.NoColorSpace;
   tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;textures.set(T,tex);
 }
 const mat=base.material.clone(), old=base.material.onBeforeCompile, prefix=parkingShader(mask);
 mat.name='Registered campus parking / terrain';
 mat.onBeforeCompile=function(s,renderer){old?.call(this,s,renderer);
  s.uniforms.tarLots={value:tex};s.vertexShader='varying vec2 vTarLots;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTarLots=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader=prefix+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float lot=tarLot(vTarLots); float cover=clamp(lot*(255./128.),0.,1.);
    float paint=clamp((lot-128./255.)*(255./127.),0.,1.);
    float grain=fract(sin(dot(floor(vTarLots*13.),vec2(12.9898,78.233)))*43758.5453);
    vec3 bitumen=mix(vec3(.100,.112,.116), vec3(.145,.148,.142),grain*.8);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(bitumen,vec3(.85,.85,.77),paint),cover);`);
 };
 mat.customProgramCacheKey=()=>base.material.customProgramCacheKey()+'/tar-lot-mask-v1';
 const patch=new T.Mesh(patchGeo,mat);patch.name='Official parking / grade-registered ground';patch.receiveShadow=true;
 // QA reads the actual sampler and mapping; this field is not used to draw.
 patch.userData.parkingMask={texture:tex,glsl:prefix,tiles:mask.tiles.map(({sourceSeq,x0,z0,x1,z1,u,v})=>({sourceSeq,x0,z0,x1,z1,u,v})),scale:mask.scale};
 base.add(patch);
}
