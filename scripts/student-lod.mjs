// Build only. Select fewer triangles from the supplied art, never re-export
// the rig, texture coordinates or skin weights. Keep small details intact.
import {readFileSync} from 'node:fs';
import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js';
export async function studentIndices(){
 await MeshoptSimplifier.ready;
 const lod={};
 for(const file of ['src/assets/student-yuri.glb','public/characters/mayu.glb','public/characters/mio.glb']){
  const glb=readFileSync(new URL('../'+file,import.meta.url)),length=glb.readUInt32LE(12);
  const doc=JSON.parse(glb.subarray(20,20+length));
  function data(index){
   const a=doc.accessors[index],v=doc.bufferViews[a.bufferView];
   const C={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
   if(!C||v.byteStride)return null;
   return new C(glb.buffer,glb.byteOffset+28+length+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1));
  }
  for(const mesh of doc.meshes)for(const p of mesh.primitives){
   const vertices=data(p.attributes.POSITION),indices=data(p.indices);
   if(!vertices||!indices||indices.length<1800||vertices.length/3>65535)continue;
   const [result]=MeshoptSimplifier.simplify(indices,vertices,3,3*Math.floor(indices.length*.06),.009);
   if(result.length>.85*indices.length)continue;
   lod[[mesh.name,p.material,vertices.length/3,indices.length]]=Buffer.from(new Uint16Array(result).buffer).toString('base64');
  }
 }
 return lod;
}
