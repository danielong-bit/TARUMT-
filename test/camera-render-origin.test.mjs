import test from 'node:test';
import assert from 'node:assert/strict';
import {groundOriginCameraBias} from '../src/camera-render-origin.mjs';
test('ground origin render camera bias is millimetre-scale only at the proven singular coordinate',()=>{
 assert.equal(groundOriginCameraBias(0,0),.001);
 assert.equal(groundOriginCameraBias(1e-10,-1e-10),.001);
 for(const [x,z] of [[.001,0],[0,.001],[.01,.01],[-3,0],[0,3],[1e-5,0],[NaN,0],[0,Infinity]])assert.equal(groundOriginCameraBias(x,z),0);
 assert.equal(groundOriginCameraBias(0,0,false),0);
});
