import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {fairConcrete,runningBrick,gateGlass,masonryCell,dampRind} from '../src/campus-materials.mjs';
test('brick bond staggers alternate rows and carries separate relief and roughness',()=>{
 assert.equal(masonryCell(.1,.004).s,.9);
 assert.ok(Math.abs(masonryCell(.1,.04).s-.4)<1e-9);
 const m=runningBrick(T,{x:2.2,y:10.9});
 assert.equal(m.map.colorSpace,T.SRGBColorSpace);
 assert.equal(m.bumpMap.colorSpace,T.NoColorSpace);
 assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace);
 assert.deepEqual(m.map.repeat.toArray(),m.bumpMap.repeat.toArray());
 assert.notDeepEqual(m.map.image.data.slice(0,12),m.bumpMap.image.data.slice(0,12));
});
test('column variations use real color, bump, roughness and opaque concrete',()=>{
 const m=fairConcrete(T,{column:true});
 assert.ok(!m.transparent&&m.bumpScale>0&&m.roughnessMap.isTexture);
 assert.equal(m.map.image.width,256);
 assert.ok(new Set(m.map.image.data.slice(0,2000)).size>24);
});
test('weathered glass and damp retain transparency throughout timeline transitions',()=>{
 const c=gateGlass(T),d=gateGlass(T,true),m=dampRind(T);
 assert.ok(d.roughness>c.roughness);
 for(const item of [c,d,m]){assert.equal(item.depthWrite,false);assert.equal(item.userData.phaseKeepTransparent,true);assert.ok(item.transparent&&item.map.isTexture);}
 assert.ok(new Set(m.map.image.data.filter((_,i)=>i%4===3)).size>30);
});
