// Offline build tool for the original Blender export only. No runtime codec.
// node scripts/optimize-student.cjs original.glb optimized.glb (sharp 0.35.5)
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {gzipSync}=require('node:zlib');
const assert=require('node:assert/strict');
const sharp=require('sharp');

const original='75f0f6d4ad2da341de8170d23042d9b889c70f22a2ae710e44bb41762f504fde';
const extension='EXT_texture_webp';
const align=n=>(n+3)&~3;

async function optimize(input){
 // This exporter uses one buffer, no sparse accessors, two equivalent
 // samplers, and only base colour, normal and specular intensity textures.
 // Do not silently discard new semantics in a different character export.
 assert.equal(createHash('sha256').update(input).digest('hex'),original,'Expected the original student-yuri.glb from abb7c98');
 const size=input.readUInt32LE(12),doc=JSON.parse(input.subarray(20,20+size));
 const bytes=doc.bufferViews.map(v=>input.subarray(28+size+v.byteOffset,28+size+v.byteOffset+v.byteLength));
 assert.deepEqual(doc.samplers[0],doc.samplers[1]);
 const images=[],textures=[],seen=new Map();
 for(const mat of doc.materials){
  const spec=mat.extensions?.KHR_materials_specular;
  if(spec?.specularTexture){
   assert.equal(spec.specularFactor??1,1);
   const source=doc.textures[spec.specularTexture.index].source;
   const png=bytes[doc.images[source].bufferView];
   // KHR_materials_specular samples only alpha here. Both a fully
   // opaque texture and the extension default multiply intensity by 1.
   const {data,info}=await sharp(png,{ignoreIcc:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   assert.equal(info.channels,4);
   for(let i=3;i<data.length;i+=4)assert.equal(data[i],255);
   delete spec.specularTexture;
   spec.specularFactor=1;
  }
  for(const ref of [mat.pbrMetallicRoughness.baseColorTexture,mat.normalTexture]){
   if(!ref)continue;
   const image=doc.images[doc.textures[ref.index].source],view=image.bufferView;
   if(!seen.has(view)){
    const src=bytes[view];
    const {data,info}=await sharp(src,{ignoreIcc:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const {width,height,channels}=info;
    const encoded=await sharp(data,{raw:{width,height,channels}}).webp({lossless:true,exact:true,effort:6}).toBuffer();
    const decoded=await sharp(encoded,{ignoreIcc:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    assert.equal(decoded.info.width,width);assert.equal(decoded.info.height,height);
    assert.ok(data.equals(decoded.data),'Changed RGBA samples in '+image.name);
    const useWebp=encoded.length<src.length;
    if(useWebp)bytes[view]=encoded;
    const source=images.length;
    images.push({...image,mimeType:useWebp?'image/webp':'image/png'});
    textures.push(useWebp?{sampler:0,extensions:{[extension]:{source}}}:{sampler:0,source});
    // Both fabric layers now await the same maps, avoiding a race between
    // two decodes of the same texture on their coincident surfaces.
    seen.set(view,source);
    console.log(image.name,width+'x'+height,src.length,'->',bytes[view].length);
   }
   ref.index=seen.get(view);
  }
 }
 const used=new Set([...doc.accessors.map(a=>a.bufferView),...seen.keys()]);
 const views=[],indices=new Map(),chunks=[];
 let length=0;
 for(const [i,view] of doc.bufferViews.entries()){
  if(!used.has(i))continue;
  const data=bytes[i];
  indices.set(i,views.length);
  views.push({...view,byteOffset:length,byteLength:data.length});
  chunks.push(data,Buffer.alloc(align(data.length)-data.length));
  length+=align(data.length);
 }
 for(const item of [...doc.accessors,...images])item.bufferView=indices.get(item.bufferView);
 doc.bufferViews=views;
 doc.images=images;doc.textures=textures;doc.samplers.length=1;
 doc.buffers[0].byteLength=length;
 if(images.some(img=>img.mimeType==='image/webp')){
  doc.extensionsUsed.push(extension);doc.extensionsRequired=[extension];
 }
 const json=Buffer.from(JSON.stringify(doc));
 const header=Buffer.alloc(20,0),bin=Buffer.alloc(8,0);
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+align(json.length)+length,8);
 header.writeUInt32LE(align(json.length),12);header.write('JSON',16);
 bin.writeUInt32LE(length);bin.write('BIN',4);
 const output=Buffer.concat([header,json,Buffer.alloc(align(json.length)-json.length,32),bin,...chunks]);
 const offset=28+output.readUInt32LE(12);
 const source=JSON.parse(input.subarray(20,20+size));
 for(const [i,accessor] of doc.accessors.entries()){
  const view=views[accessor.bufferView],start=offset+view.byteOffset;
  assert.ok(bytes[source.accessors[i].bufferView].equals(output.subarray(start,start+view.byteLength)),
   'Changed geometry, skin or animation payload at accessor '+i);
 }
 return output;
}

async function run(){
 const [from,to]=process.argv.slice(2);
 assert.ok(from&&to&&from!==to,'Pass distinct input and output GLB paths');
 const input=fs.readFileSync(from),output=await optimize(input);
 fs.writeFileSync(to,output,{flag:'wx'});
 const wire=b=>gzipSync(b,{level:4}).length;
 console.log('GLB',input.length,'->',output.length,'gzip',wire(input),'->',wire(output));
}
run().catch(err=>{console.error(err);process.exitCode=1;});
