import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {bottomUpRgba,preparedTerrainTexture} from '../src/overview/prepared-terrain-texture.mjs';
import {disposeModel} from '../src/overview/draft.mjs';

function fixture(width=3,height=3){
 const backing=new Uint8ClampedArray(width*height*4+8),pixels=backing.subarray(4,backing.length-4);for(let i=0;i<pixels.length;i++)pixels[i]=i*19%256;
 const calls=[],canvas={getContext(type,opts){calls.push([type,opts]);return {putImageData(...args){calls.push(args)}};}};
 return {prepared:{pixels,width,height},calls,canvas,options:{createCanvas:()=>canvas,createImageData:(data,w,h)=>({data,w,h})}};
}
test('flips entire RGBA rows, keeps alpha and input offset/bytes, handles odd/even/single row',()=>{
 for(const height of [1,2,3,4]){
  const {prepared}=fixture(3,height),before=prepared.pixels.slice();const got=bottomUpRgba(prepared.pixels,3,height);
  assert(got instanceof Uint8Array);assert.notStrictEqual(got.buffer,prepared.pixels.buffer);assert.deepEqual(prepared.pixels,before);
  const row=3*4;for(let y=0;y<height;y++)assert.deepEqual(Array.from(got.subarray(y*row,(y+1)*row)),Array.from(before.subarray((height-y-1)*row,(height-y)*row)));
 }
 assert.throws(()=>bottomUpRgba(new Uint8Array(3),1,1),/Invalid/);
});
test('DataTexture preserves CanvasTexture SRGB, mipmap, linear filter and alpha settings',()=>{
 const {prepared,calls,options}=fixture();const texture=preparedTerrainTexture(T,prepared,4096,options),canvas=new T.CanvasTexture({});canvas.colorSpace=T.SRGBColorSpace;canvas.anisotropy=4;
 assert.equal(calls.length,0);assert.ok(texture.isDataTexture&&texture.version>0);assert.equal(texture.type,T.UnsignedByteType);assert.equal(texture.format,T.RGBAFormat);
 for(const p of ['colorSpace','anisotropy','wrapS','wrapT','magFilter','minFilter','generateMipmaps','premultiplyAlpha','unpackAlignment','mapping'])assert.equal(texture[p],canvas[p],p);
 assert.equal(texture.flipY,false);assert.equal(canvas.flipY,true);assert.deepEqual(texture.image.data,bottomUpRgba(prepared.pixels,prepared.width,prepared.height));
 // Retained bytes can be uploaded again after restoration, without using a canvas.
 const bytes=texture.image.data;texture.needsUpdate=true;assert.strictEqual(texture.image.data,bytes);
 let disposed=0;texture.addEventListener('dispose',()=>disposed++);const scene=new T.Scene();scene.add(new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:texture})));disposeModel({scene},null);assert.equal(disposed,1);
});
test('insufficient, absent or invalid maxTextureSize retains untouched original Canvas path',()=>{
 for(const cap of [2,undefined,NaN,Infinity]){
  const {prepared,calls,options,canvas}=fixture();const before=prepared.pixels.slice(),texture=preparedTerrainTexture(T,prepared,cap,options);
  assert.ok(texture.isCanvasTexture);assert.strictEqual(texture.image,canvas);assert.equal(canvas.width,prepared.width);assert.equal(canvas.height,prepared.height);
  assert.deepEqual(calls[0],['2d',{willReadFrequently:true}]);assert.strictEqual(calls[1][0].data,prepared.pixels);assert.deepEqual(prepared.pixels,before);assert.equal(texture.colorSpace,T.SRGBColorSpace);assert.equal(texture.anisotropy,4);
 }
});
test('direct allocation failure uses original pixels for Canvas fallback',()=>{
 const {prepared,options,calls}=fixture();const texture=preparedTerrainTexture({...T,DataTexture:class{constructor(){throw Error('allocation unavailable')}}},prepared,4096,options);assert.ok(texture.isCanvasTexture);assert.strictEqual(calls[1][0].data,prepared.pixels);
});
