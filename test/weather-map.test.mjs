import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {weatherMap} from '../src/age.mjs';

const HASH='7a0a67ba5bee376902db553b57a11021d32437b915d245d0b5673a0fbbdc0e21';
const sha=(data)=>createHash('sha256').update(data).digest('hex');

test('weather map preserves all 512×512 RGBA bytes and renderer texture settings',()=>{
 const tex=weatherMap(T);
 try {
  assert.equal(tex.image.width,512);assert.equal(tex.image.height,512);
  assert.ok(tex.image.data instanceof Uint8Array);assert.equal(tex.image.data.length,512*512*4);
  assert.equal(sha(tex.image.data),HASH);
  assert.equal(tex.wrapS,T.RepeatWrapping);assert.equal(tex.wrapT,T.RepeatWrapping);
  assert.equal(tex.generateMipmaps,true);assert.equal(tex.minFilter,T.LinearMipmapLinearFilter);
  assert.equal(tex.magFilter,T.LinearFilter);assert.equal(tex.format,T.RGBAFormat);
  assert.equal(tex.type,T.UnsignedByteType);assert.equal(tex.flipY,false);
  assert.equal(tex.unpackAlignment,1);assert.equal(tex.version,1);
 } finally {tex.dispose();}
});

test('weather map calls restart the seed and have independent texture data',()=>{
 const first=weatherMap(T),second=weatherMap(T);
 try {
  assert.notStrictEqual(first,second);assert.notStrictEqual(first.image.data,second.image.data);
  assert.equal(sha(first.image.data),HASH);assert.equal(sha(second.image.data),HASH);
  first.image.data[0]^=255;assert.equal(sha(second.image.data),HASH);
 } finally {first.dispose();second.dispose();}
});
