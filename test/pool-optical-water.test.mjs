import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { opticalWater } from '../src/campus-packs/pool-water.mjs';
import { BASINS } from '../src/campus-packs/pool-layout.mjs';

function bind(spec,lite) {
  const material=new T.MeshStandardMaterial({map:new T.Texture()});
  const mesh=new T.Mesh(new T.PlaneGeometry(),material);
  opticalWater(T,material,spec,lite)(mesh);
  const shader={...T.ShaderLib.standard, uniforms:{}};
  material.onBeforeCompile(shader);
  return {material,mesh,shader};
}

test('Water opts out of the chunky campus directional-shadow texel grid without changing global or spot shadows',()=>{
  const stock=T.ShaderChunk.lights_fragment_begin;
  assert.match(stock,/getShadow\( directionalShadowMap/);
  for(const lite of [true,false])for(const spec of BASINS){
    const {shader,material}=bind(spec,lite);
    assert.doesNotMatch(shader.fragmentShader,/getShadow\( directionalShadowMap/);
    assert.match(shader.fragmentShader,/getShadow\( spotShadowMap/);
    assert.equal(shader.uniforms.poolDepth.value,spec.depth);
    assert.ok(shader.uniforms.poolSpan.value.equals(new T.Vector2(spec.w,spec.d)));
    assert.equal(material.transparent,false,'one front-face pass; do not add transparency sorting');
  }
  assert.equal(T.ShaderChunk.lights_fragment_begin,stock);
});

test('Both quality modes keep the wall/floor first-hit distance and animate on render; reduced motion pins the phase',()=>{
  const saved=globalThis.matchMedia;
  const pref={matches:false};
  try {
    globalThis.matchMedia=()=>pref;
    const full=bind(BASINS[0],false),lite=bind(BASINS[1],true);
    assert.notEqual(full.material.customProgramCacheKey(),lite.material.customProgramCacheKey());
    for(const {shader,mesh}of [full,lite]){
      assert.match(shader.fragmentShader,/min\(floorT,min\(wallT.x,wallT.y\)\)/);
      mesh.onBeforeRender();assert.ok(shader.uniforms.poolTime.value>0);
      pref.matches=true;mesh.onBeforeRender();assert.equal(shader.uniforms.poolTime.value,0);
      pref.matches=false;
    }
  } finally {if(saved===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=saved;}
});
