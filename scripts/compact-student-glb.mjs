// Lossless embedded PNG-byte compaction for the supplied Yuri GLB.
// Usage: node compact-student-glb.mjs source.glb candidate.glb audit.json
// Never edit the input file, and preserve actual Three r185 texture identities.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';

const sha=b=>createHash('sha256').update(b).digest('hex');
const pad=n=>(4-n%4)%4;
const PNG=Buffer.from('89504e470d0a1a0a','hex');
const srcPath=resolve(process.argv[2]??''),destPath=resolve(process.argv[3]??''),reportPath=resolve(process.argv[4]??destPath+'.audit.json');
assert(process.argv[2]&&process.argv[3]&&new Set([srcPath,destPath,reportPath]).size===3,'Distinct source, candidate and audit paths are required');

function parseGLB(raw){
 assert(raw.length>=28&&raw.toString('ascii',0,4)==='glTF'&&raw.readUInt32LE(4)===2&&raw.readUInt32LE(8)===raw.length);
 const jsonLength=raw.readUInt32LE(12),jsonStart=20,binHeader=jsonStart+jsonLength;
 assert.equal(jsonLength%4,0);assert.equal(raw.toString('ascii',16,20),'JSON');
 const json=JSON.parse(raw.subarray(jsonStart,binHeader).toString('utf8'));
 const binLength=raw.readUInt32LE(binHeader),binStart=binHeader+8;
 assert.equal(binLength%4,0);assert.equal(raw.toString('hex',binHeader+4,binStart),'42494e00');
 assert.equal(binStart+binLength,raw.length,'Only a single JSON and BIN chunk is supported');
 const bin=raw.subarray(binStart);
 assert.equal(json.buffers.length,1);assert.equal(json.buffers[0].uri,undefined);
 assert(json.buffers[0].byteLength<=bin.length&&bin.length-json.buffers[0].byteLength<=3);
 return {json,bin};
}
function payload({json,bin},index){
 const view=json.bufferViews[index],start=view.byteOffset??0;
 assert(view&&view.buffer===0&&start%4===0&&Number.isSafeInteger(view.byteLength)&&view.byteLength>0&&start+view.byteLength<=json.buffers[0].byteLength);
 return bin.subarray(start,start+view.byteLength);
}
function validateViews(glb){
 const {json,bin}=glb;
 const ranges=json.bufferViews.map((v,i)=>{payload(glb,i);return [v.byteOffset??0,(v.byteOffset??0)+v.byteLength,i];}).sort((a,b)=>a[0]-b[0]);
 let end=0;
 for(const [start,stop] of ranges){
  assert(start>=end&&start-end<=3,'Overlapping views or unaccounted non-padding BIN bytes');
  assert(bin.subarray(end,start).every(x=>x===0),'Nonzero padding is unsupported');
  end=stop;
 }
 assert(json.buffers[0].byteLength-end<=3&&bin.subarray(end).every(x=>x===0));
}
function checkIndex(i,list,what){assert(Number.isInteger(i)&&i>=0&&i<list.length,what);}
function references(j){
 const {nodes,meshes,skins,accessors,materials,images,textures,samplers,scenes,animations,bufferViews}=j;
 for(const [i,n] of nodes.entries()){
  for(const c of n.children??[])checkIndex(c,nodes,'child node '+i);
  if(n.mesh!==undefined)checkIndex(n.mesh,meshes,'node mesh '+i);
  if(n.skin!==undefined)checkIndex(n.skin,skins,'node skin '+i);
 }
 for(const scene of scenes)for(const n of scene.nodes??[])checkIndex(n,nodes,'scene node');
 checkIndex(j.scene,scenes,'selected scene');
 for(const s of skins){for(const n of s.joints)checkIndex(n,nodes,'joint');if(s.skeleton!==undefined)checkIndex(s.skeleton,nodes,'skeleton root');if(s.inverseBindMatrices!==undefined)checkIndex(s.inverseBindMatrices,accessors,'inverse bind');}
 for(const m of meshes)for(const p of m.primitives){
  for(const a of Object.values(p.attributes))checkIndex(a,accessors,'mesh attribute');
  for(const target of p.targets??[])for(const a of Object.values(target))checkIndex(a,accessors,'morph attribute');
  if(p.indices!==undefined)checkIndex(p.indices,accessors,'mesh indices');
  if(p.material!==undefined)checkIndex(p.material,materials,'mesh material');
 }
 for(const a of animations){
  for(const s of a.samplers){checkIndex(s.input,accessors,'time accessor');checkIndex(s.output,accessors,'animation output');}
  for(const c of a.channels){checkIndex(c.sampler,a.samplers,'animation channel sampler');checkIndex(c.target.node,nodes,'animation channel node');}
 }
 for(const t of textures){checkIndex(t.source,images,'image source');checkIndex(t.sampler,samplers,'sampler');}
 for(const a of accessors)checkIndex(a.bufferView,bufferViews,'accessor buffer view');
 for(const i of images)checkIndex(i.bufferView,bufferViews,'image buffer view');
 const roles=images.map(()=>[]);
 function walkMaterial(value,path,material){
  if(!value||typeof value!=='object')return;
  for(const [k,v] of Object.entries(value)){
   if(k.endsWith('Texture')&&v&&typeof v==='object'&&'index' in v){
    checkIndex(v.index,textures,'material texture');const t=textures[v.index];
    roles[t.source].push({material,path:[...path,k].join('.'),texture:v.index,info:v});
   }else walkMaterial(v,[...path,k],material);
  }
 }
 for(const m of materials)walkMaterial(m,[],m.name);
 assert(roles.every(r=>r.length>0),'Unused image is outside the verified asset contract');
 // Abort rather than miss an unknown extension's bufferView reference.
 const viewPaths=[];
 function walk(o,p=[]){if(!o||typeof o!=='object')return;for(const [k,v] of Object.entries(o)){
  if(k==='bufferView'){assert((p[0]==='images'||p[0]==='accessors')&&p.length===2,'Unsupported bufferView reference '+p.join('.'));viewPaths.push([p[0],+p[1],v]);}
  else walk(v,[...p,k]);
 }}
 walk(j);assert.equal(viewPaths.length,accessors.length+images.length);
 return roles;
}
function accessorBytes(glb,a){
 assert(!a.sparse,'Sparse accessors are outside this script contract');
 const size={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}[a.componentType];
 const [cols,rows]=({SCALAR:[1,1],VEC2:[1,2],VEC3:[1,3],VEC4:[1,4],MAT2:[2,2],MAT3:[3,3],MAT4:[4,4]})[a.type]??[];
 assert(size&&cols&&rows&&Number.isInteger(a.count)&&a.count>0);
 const view=glb.json.bufferViews[a.bufferView],bytes=payload(glb,a.bufferView),offset=a.byteOffset??0,column=rows*size+(cols>1?pad(rows*size):0),item=cols*column,stride=view.byteStride??item;
 assert.equal((offset+(view.byteOffset??0))%size,0);assert(stride>=item&&offset+(a.count-1)*stride+item<=bytes.length);
 if(stride===item)return bytes.subarray(offset,offset+a.count*item);
 const out=Buffer.alloc(a.count*item);
 for(let i=0;i<a.count;i++)bytes.copy(out,i*item,offset+i*stride,offset+i*stride+item);
 return out;
}
function pngInfo(bytes){
 assert(bytes.subarray(0,8).equals(PNG)&&bytes.toString('ascii',12,16)==='IHDR','Expected original PNG');
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);assert(width>0&&height>0);
 let at=8,foundEnd=false;
 while(at+12<=bytes.length){
  const length=bytes.readUInt32BE(at),type=bytes.toString('ascii',at+4,at+8);assert(at+12+length<=bytes.length);
  at+=12+length;if(type==='IEND'){assert.equal(length,0);foundEnd=true;break;}
 }
 assert(foundEnd&&at===bytes.length,'Incomplete PNG payload');
 return {width,height};
}
function createGLB(j,bin){
 const text=Buffer.from(JSON.stringify(j),'utf8'),jbuf=Buffer.concat([text,Buffer.alloc(pad(text.length),0x20)]);
 const bbuf=Buffer.concat([bin,Buffer.alloc(pad(bin.length))]),head=Buffer.alloc(20),bhead=Buffer.alloc(8);
 head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(20+jbuf.length+8+bbuf.length,8);head.writeUInt32LE(jbuf.length,12);head.write('JSON',16);
 bhead.writeUInt32LE(bbuf.length);bhead.write('BIN',4);
 return Buffer.concat([head,jbuf,bhead,bbuf]);
}

const origRaw=readFileSync(srcPath),old=parseGLB(origRaw),j=old.json;
validateViews(old);const roles=references(j);
assert.deepEqual(j.extensionsUsed,['KHR_materials_specular']);assert.equal(j.extensionsRequired,undefined);
assert.equal(j.samplers.length,1);assert(j.textures.every(t=>t.sampler===0));
const accessorViews=new Set(j.accessors.map(a=>a.bufferView)),viewOwners=new Map(),canonical=new Map(),aliases=new Map(),groups=[];
for(const [i,image] of j.images.entries()){
 const id=image.bufferView,v=j.bufferViews[id],bytes=payload(old,id);
 assert.equal(image.mimeType,'image/png');pngInfo(bytes);
 assert(!accessorViews.has(id)&&!viewOwners.has(id)&&v.target===undefined&&v.byteStride===undefined,'Image view also has another use');
 viewOwners.set(id,i);
 const hash=sha(bytes),existing=canonical.get(hash);
 if(existing!==undefined){
  assert(payload(old,existing).equals(bytes),'Digest collision');
  aliases.set(id,existing);groups.push({canonicalImage:viewOwners.get(existing),duplicateImage:i,oldView:id,canonicalView:existing,sha256:hash,bytes:bytes.length});
 }else canonical.set(hash,id);
}
if(!aliases.size)throw Error('No distinct duplicate bufferViews available');
const outJ=structuredClone(j),remap=new Map(),outViews=[],chunks=[];let offset=0;
for(const [i,originalView] of j.bufferViews.entries()){
 if(aliases.has(i))continue;
 const bytes=payload(old,i);remap.set(i,outViews.length);
 outViews.push({...originalView,byteOffset:offset});
 chunks.push(bytes);offset+=bytes.length;
 const padding=pad(offset);
 if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}
}
for(const [i,canon] of aliases){assert(remap.has(canon));remap.set(i,remap.get(canon));}
outJ.bufferViews=outViews;
for(const a of outJ.accessors)a.bufferView=remap.get(a.bufferView);
for(const i of outJ.images)i.bufferView=remap.get(i.bufferView);
// Critical: r185 caches a Texture by (bufferView index + ':' + sampler).
// If duplicate image entries keep the original sampler index, names/objects
// merge at load time despite distinct image indices. Copy the EXACT sampler
// descriptor so each original source still has its own texture-cache key.
const loaderKeys=new Set(),samplerForImage=new Map();
for(const [idx,t] of outJ.textures.entries()){
 let sampler=t.sampler;
 const image=outJ.images[t.source],baseSampler=j.textures[idx].sampler;
 if(samplerForImage.has(t.source))sampler=samplerForImage.get(t.source);
 else{
  if(loaderKeys.has(image.bufferView+':'+sampler)){
   // Reuse an equivalent sampler index whenever it is not already used
   // by this physical payload. Distinct images with other payloads can
   // share the same immutable sampler descriptor as before.
   sampler=outJ.samplers.findIndex((s,i)=>JSON.stringify(s)===JSON.stringify(j.samplers[baseSampler])&&!loaderKeys.has(image.bufferView+':'+i));
   if(sampler<0){sampler=outJ.samplers.length;outJ.samplers.push(structuredClone(j.samplers[baseSampler]));}
  }
  samplerForImage.set(t.source,sampler);loaderKeys.add(image.bufferView+':'+sampler);
 }
 t.sampler=sampler;
}
const compactBin=Buffer.concat(chunks);assert.equal(compactBin.length,offset);outJ.buffers[0].byteLength=compactBin.length;
const candidate=createGLB(outJ,compactBin),next=parseGLB(candidate);validateViews(next);const nextRoles=references(next.json);
assert.deepEqual(roles,nextRoles);
const normalize=glb=>{
 const p=structuredClone(glb.json);delete p.buffers;delete p.bufferViews;delete p.samplers;
 for(const a of p.accessors)delete a.bufferView;
 for(const i of p.images)delete i.bufferView;
 for(const t of p.textures)delete t.sampler;
 return p;
};
assert.deepEqual(normalize(old),normalize(next),'Non-layout model JSON changed');
const allViews=j.bufferViews.map((v,i)=>{
 const mapped=remap.get(i),before=payload(old,i),after=payload(next,mapped);
 assert(before.equals(after),'BufferView bytes changed: '+i);
 const v2=next.json.bufferViews[mapped];assert.deepEqual({...v,byteOffset:0},{...v2,byteOffset:0});
 return {beforeView:i,afterView:mapped,bytes:before.length,sha256:sha(before),alias:aliases.has(i)};
});
const allAccessors=j.accessors.map((a,i)=>{
 const before=accessorBytes(old,a),after=accessorBytes(next,next.json.accessors[i]);
 assert(before.equals(after),'Accessor bytes changed: '+i);
 return {index:i,beforeView:a.bufferView,afterView:next.json.accessors[i].bufferView,bytes:before.length,sha256:sha(before)};
});
const allImages=j.images.map((image,i)=>{
 const before=payload(old,image.bufferView),after=payload(next,next.json.images[i].bufferView);
 assert(before.equals(after));const info=pngInfo(after);
 return {index:i,name:image.name,beforeView:image.bufferView,afterView:next.json.images[i].bufferView,bytes:before.length,sha256:sha(before),...info,roles:roles[i]};
});
const textureKeys=new Set(),textureAudit=j.textures.map((t,i)=>{
 const n=next.json.textures[i];assert.deepEqual(j.samplers[t.sampler],next.json.samplers[n.sampler]);assert.equal(t.source,n.source);
 const key=next.json.images[n.source].bufferView+':'+n.sampler;assert(!textureKeys.has(key),'Merged loader texture cache objects: '+i);textureKeys.add(key);
 return {texture:i,source:t.source,imageName:j.images[t.source].name,oldSampler:t.sampler,newSampler:n.sampler,cacheKey:key};
});
assert.equal(textureKeys.size,j.textures.length);
const report={source:{bytes:origRaw.length,sha256:sha(origRaw),binBytes:old.bin.length},candidate:{bytes:candidate.length,sha256:sha(candidate),binBytes:next.bin.length},
 bytesSaved:origRaw.length-candidate.length,ratioSaved:(origRaw.length-candidate.length)/origRaw.length,rawDuplicatePngBytes:groups.reduce((sum,g)=>sum+g.bytes,0),duplicates:groups,
 counts:{accessors:j.accessors.length,bufferViewsBefore:j.bufferViews.length,bufferViewsAfter:next.json.bufferViews.length,images:j.images.length,uniquePngPayloads:canonical.size,textures:j.textures.length,uniqueTextureCacheKeys:textureKeys.size,samplersBefore:j.samplers.length,samplersAfter:next.json.samplers.length,nodes:j.nodes.length,meshes:j.meshes.length,skins:j.skins.length,animations:j.animations.length,materials:j.materials.length,animationChannels:j.animations.reduce((a,v)=>a+v.channels.length,0)},
 allAccessors,allViews,allImages,textureAudit,checks:['Every original bufferView payload exactly unchanged; candidate range layout non-overlapping, aligned, in bounds.','All accessor bytes and definitions preserved apart from equivalent bufferView indices.','All image names, roles and PNG bytes preserved.','All material, mesh, node, skin, animation, scene JSON preserved.','Effective sampler descriptors identical, original image/texture indices distinct, r185 texture cache keys unique.'],limitations:'No image re-encoding, no decoded image sharing, no real GPU profiling or official validator execution in this run.'};
writeFileSync(destPath,candidate,{flag:'wx'});writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({source:report.source,candidate:report.candidate,bytesSaved:report.bytesSaved,ratioSaved:report.ratioSaved,rawDuplicatePngBytes:report.rawDuplicatePngBytes,counts:report.counts,duplicates:report.duplicates},null,2));
