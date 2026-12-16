// Optional: node verify-spatial.mjs ../src   (requires the project's Three package)
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createSpatialFill} from './spatial.mjs';
const path=resolve(process.argv[2]||dirname(fileURLToPath(import.meta.url))+'/../src','world.mjs');
const T=createRequire(path)('three');
const d=JSON.parse(readFileSync(new URL('./irradiance.json',import.meta.url)));
const group=new T.Group(), g=new T.BoxGeometry(), std=new T.MeshStandardMaterial(),
  lambert=new T.MeshLambertMaterial(),raw=new T.MeshBasicMaterial();
const original=std.onBeforeCompile, key=std.customProgramCacheKey();
group.add(new T.Mesh(g,std),new T.InstancedMesh(g,std,4),new T.Mesh(g,[lambert,raw]));
const fill=createSpatialFill(T,group,d);
assert.equal(fill.materialCount,2);
assert.notEqual(std.customProgramCacheKey(),key);
assert.equal(raw.onBeforeCompile,original);
for(const [shaderId,m] of [['standard',std],['lambert',lambert]]){
  const shader={fragmentShader:T.ShaderLib[shaderId].fragmentShader,uniforms:{}};
  m.onBeforeCompile(shader);
  assert(shader.fragmentShader.includes('irradiance+=mix(courtyardA,courtyardB'));
  assert(shader.fragmentShader.indexOf('irradiance+=mix')<shader.fragmentShader.indexOf('#include <lights_fragment_end>'));
  const u=shader.uniforms, {image}=u.uCourtyardProbes.value;
  assert.equal(image.width,d.size[0]);assert.equal(image.height,d.size[1]*2);
  const scale=u.uCourtyardEnergy.value/(Math.PI*.35);
  const encoded=image.data;
  let k=0;
  for(const era of ['present','after']){
    const field=d.timelines[era].rgb;
    for(let i=0;i<field.length;i+=3){
      for(let c=0;c<3;c++)assert(Math.abs(encoded[k++]*scale/255-field[i+c])<scale/510+1e-12);
      assert.equal(encoded[k++],255);
    }
  }
  fill.update(.69);assert.equal(u.uCourtyardBlend.value,.69);
  fill.update(2);assert.equal(u.uCourtyardBlend.value,1);
}
fill.dispose();assert.equal(std.onBeforeCompile,original);
assert.equal(std.customProgramCacheKey(),key);
console.log('Three r'+T.REVISION+': Standard, Lambert, instancing, atlas bytes, timeline update and cleanup passed. This is not a browser GPU test.');
