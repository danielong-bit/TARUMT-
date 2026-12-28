import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusGlazing} from '../src/campus-glazing.mjs';
import {nightSignLevel} from '../src/campus-night-signs.mjs';
import {createCinematic} from '../src/cinematic.mjs';

test('window lighting composes with cinematic shaders and uses existing panes only',()=>{
 const scene=new T.Scene(),glass=new T.MeshStandardMaterial({name:'fumed glass'});
 const tower=new T.MeshStandardMaterial({name:'apartment glazing'}),other=new T.MeshStandardMaterial({name:'glass doors'});
 const batch=new T.InstancedMesh(new T.BoxGeometry(),glass,8);
 scene.add(batch);
 const update=installCampusGlazing([glass,tower,other]);
 const air=createCinematic(T,{scene,lite:true});
 const shader={...T.ShaderLib.standard,uniforms:{}};
 glass.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/instanceMatrix\*paneOrigin/);
 assert.ok(shader.vertexShader.includes("length((modelMatrix*paneHeight).xyz)>1.15"));
 assert.match(shader.fragmentShader,/totalEmissiveRadiance\+=lamp/);
 assert.match(glass.customProgramCacheKey(),/classroom-glass-v1.*campus-air/);
 assert.equal(scene.children.length,1);
 assert.equal(batch.count,8);
 assert.equal(batch.material,glass);
 assert.equal(other.roughness,1);
 assert.equal(tower.roughness,.31);
 assert.equal(tower.onBeforeCompile,other.onBeforeCompile);
 const version=glass.version;
 for(const [weather,value] of [[{},0],[{dusk:1},.58],[{night:1},1],[{night:1,era:1},0]]){
  update(nightSignLevel(weather));
  assert.equal(shader.uniforms.uRoomLevel.value,value);
 }
 assert.equal(glass.version,version);
 air.dispose();
});
