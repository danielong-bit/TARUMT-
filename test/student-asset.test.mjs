import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const file=readFileSync(new URL('../src/assets/student-yuri.glb',import.meta.url));
const size=file.readUInt32LE(12);
const doc=JSON.parse(file.subarray(20,20+size));
function bytes(index){
 const {byteOffset,byteLength}=doc.bufferViews[index],start=28+size+byteOffset;
 return file.subarray(start,start+byteLength);
}

test('student keeps the original geometry, skin weights, skeleton and Walk clip',()=>{
 // Baseline from abb7c98. Packing may renumber views and move their offsets.
 const {meshes,nodes,skins,animations,scenes,scene}=doc;
 const digest=createHash('sha256').update(JSON.stringify({meshes,nodes,skins,animations,scenes,scene}));
 for(const {bufferView,...accessor} of doc.accessors){
  const {byteOffset,byteLength,...view}=doc.bufferViews[bufferView];
  digest.update(JSON.stringify([accessor,view,byteLength])).update(bytes(bufferView));
 }
 assert.equal(digest.digest('hex'),'68b27687f47405b35a7933151606be81f5e65731ad43f07ba9e38b12383e0806');
});

test('student textures stay lossless at original resolution and share duplicate maps',()=>{
 assert.ok(doc.extensionsRequired.includes('EXT_texture_webp'));
 const resolution=ref=>{
  if(!ref)return null;
  const texture=doc.textures[ref.index];
  const image=doc.images[texture.extensions.EXT_texture_webp.source];
  const data=bytes(image.bufferView);
  assert.equal(image.mimeType,'image/webp');
  assert.equal(data.toString('ascii',8,16),'WEBPVP8L');
  const wh=data.readUInt32LE(21);
  return [(wh&16383)+1,((wh>>>14)&16383)+1];
 };
 const maps=Object.fromEntries(doc.materials.map(m=>{
  const spec=m.extensions?.KHR_materials_specular;
  if(spec)assert.deepEqual(spec,{specularFactor:1});
  return [m.name,[resolution(m.pbrMetallicRoughness.baseColorTexture),resolution(m.normalTexture)]];
 }));
 assert.deepEqual(maps,{
  lashes:[[256,128],null],shadow:[[128,128],null],face:[[512,1024],[256,512]],
  skin:[[1024,1024],[1024,1024]],dress:[[1024,1024],[512,512]],dressBack:[[1024,1024],[512,512]],
  pants:[[512,512],[512,512]],eyes:[[128,128],[32,32]],
  hair:[[1024,1024],[512,512]],hairBack:[[1024,1024],[512,512]]
 });
 assert.equal(doc.images.length,14);
 assert.equal(doc.textures.length,14);
 assert.ok(gzipSync(file,{level:4}).length<3_500_000);
});
