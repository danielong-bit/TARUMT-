import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareGroundAttributes} from '../src/ground-bounds.mjs';
import {makeCampusGround} from '../src/grade-scene.mjs';

test('transferred ground preserves normals and culling bounds for both index widths',()=>{
 for(const Index of [Uint16Array,Uint32Array]){
  const data={position:new Float32Array([-1,2,4,0,1,6,2,-2,4,1,2,2]),
   uv:new Float32Array(8),color:new Float32Array(12),index:new Index([0,1,2,0,2,3])};
  const build=preparedGround=>makeCampusGround(T,null,{preparedGround}).geometry;
  const expected=build(data);
  prepareGroundAttributes(data);
  const received=structuredClone(data,{transfer:[data.normal.buffer]});
  const actual=build(received);
  assert.equal(actual.attributes.normal.array,received.normal);
  assert.deepEqual(actual.attributes.normal.array,expected.attributes.normal.array);
  assert.deepEqual(actual.boundingBox,expected.boundingBox);
  assert.deepEqual(actual.boundingSphere,expected.boundingSphere);
 }
});
