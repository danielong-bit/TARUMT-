import test from 'node:test';
import assert from 'node:assert/strict';
import {openLandscapeCache,terrainBuffers} from '../src/overview/landscape-cache.mjs';

test('unversioned pages and disabled storage still use ordinary map generation',async()=>{
 const blocked={open(){throw Error('Storage unavailable');}};
 assert.equal(await openLandscapeCache(null,blocked),undefined);
 assert.equal(await openLandscapeCache('release',blocked),undefined);
});
test('only complete map pixels and aligned face buffers are transferred',()=>{
 const triangles=()=>new Float32Array(9);
 const entry={width:3975,height:2640,bottomUp:true,blocks:[],plants:[],
  districtBuffers:{position:triangles(),color:triangles(),normal:triangles(),nightNear:new Float32Array(3)}};
 assert.equal(terrainBuffers(entry),null);
 entry.pixels=new Uint8ClampedArray(3975*2640*4);
 assert.equal(terrainBuffers(entry).length,5);
 assert.equal(terrainBuffers({...entry,bottomUp:false}),null);
 entry.districtBuffers.normal=new Float32Array(8);
 assert.equal(terrainBuffers(entry),null);
});
