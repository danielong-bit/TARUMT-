import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {campusRadiance,radiancePreset,cachedProbe,decodeProbes} from '../src/campus-radiance.mjs';
import {readFileSync} from 'node:fs';
import {finishPixels,campusSurfaces} from '../src/surface-finish.mjs';
import {wetRoads} from '../src/sandbox/rain.mjs';
import {mergeGatePaint} from '../src/static-batching.mjs';
import {guardModel} from '../src/sandbox/guardModel.mjs';
import {frameBudget} from '../src/frame-budget.mjs';
import {createCinematic} from '../src/cinematic.mjs';

test('offline sky probes retain distinct linear HDR maps and fall back on bad data',async()=>{
 const source=JSON.parse(readFileSync(new URL('../src/assets/sky-probes.json',import.meta.url)));
 const pixels=await decodeProbes(source.rgba16f);
 assert.equal(await decodeProbes('broken'),null);
 const sums=new Set();
 for(const key of ['rush','lunch','rain','night']){
  const probe=cachedProbe(T,pixels,key),t=probe.texture;
  assert.equal(t.mapping,T.CubeUVReflectionMapping);
  assert.equal(t.colorSpace,T.LinearSRGBColorSpace);
  assert.equal(t.type,T.HalfFloatType);
  assert.equal(t.image.data.length,336*128*4);
  assert.ok(t.image.data.some(v=>v>0));
  sums.add(t.image.data.reduce((a,v)=>a+v,0));
  probe.dispose();
 }
 assert.equal(sums.size,4);
});

test('diffuse fill specialization leaves the shadowed sun on the original Three shader',()=>{
 const scene=new T.Scene(),material=new T.MeshStandardMaterial();
 scene.add(new T.Mesh(undefined,material));
 const air=createCinematic(T,{scene,lite:true});
 const shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};
 material.onBeforeCompile(shader,{});
 const loop=shader.fragmentShader.split('for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ )')[1].split('#pragma unroll_loop_end')[0];
 assert.match(loop,/UNROLLED_LOOP_INDEX == 1/);
 assert.match(loop,/BRDF_Lambert\(material.diffuseContribution\)/);
 assert.match(loop,/#else\s*RE_Direct\( directLight,/);
 air.dispose();
});

test('one fixed-size bake per preset, correct transitions and complete Low teardown',()=>{
 let bakes=0,disposed=0,freed=0;
 class PMREMGenerator {
  fromScene(scene,sigma,near,far,options){
   assert.equal(options.size,32);assert.ok(scene.children[0].isMesh);bakes++;
   return {texture:{},dispose(){disposed++;}};
  }
  dispose(){freed++;}
 }
 const scene=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();
 scene.fog=new T.FogExp2();
 sun.shadow.mapSize.set(2048,2048);
 const r=campusRadiance({...T,PMREMGenerator},{extensions:{has:()=>true},
  getContext:()=>({isContextLost:()=>false})},scene,sun,hemi,false);
 r.quality('auto');
 assert.equal(scene.children[0].castShadow,false);
 const presets=[[8,0,0,'rush'],[12.5,0,0,'lunch'],[16.5,1,0,'rain'],[1.4,0,1,'night']];
 for(const [h,rain,night,k] of presets){
  assert.equal(radiancePreset(h,rain,night),k);r.bake(k);
 }
 for(let i=0;i<3;i++)for(const [h,rain,night,k] of presets){
  r.bake(k);
  for(let j=0;j<45;j++){
   scene.fog.density=.00345;r.update(h,{rain,night},1/60,false,false);
  }
  assert.equal(scene.environment.name,'KL sky / '+k);
 }
 assert.equal(bakes,4);assert.equal(freed,1);
 r.quality('low');r.update(8,null,.016,false,true);
 assert.equal(disposed,4);assert.equal(scene.environment,null);
 assert.equal(sun.shadow.mapSize.x,768);
 r.quality('high');r.update(8,null,.016,false,true);
 assert.equal(bakes,5);assert.equal(sun.shadow.mapSize.x,2048);
 r.dispose();assert.equal(disposed,5);assert.equal(scene.children.length,0);
});

test('packed finishes are deterministic, non-flat and sized for mipmaps',()=>{
 for(let i=0;i<4;i++){
  const p=finishPixels(i);
  assert.equal(p.length,512*512*4);
  assert.deepEqual(p,finishPixels(i));
  assert.ok(p.some((v,k)=>k%4===1&&v!==128));
  assert.ok(p.some((v,k)=>k%4===2&&v!==255));
 }
});

test('Low removes map inputs and rain restores dry curb finish',()=>{
 const scene=new T.Scene(),normal=new T.Texture(),env=new T.Texture();
 const curb=new T.MeshStandardMaterial({name:'gate curb'});
 const wall=new T.MeshStandardMaterial({normalMap:normal,envMap:env});
 scene.add(new T.Mesh(undefined,curb),new T.Mesh(undefined,wall));
 const surfaces=campusSurfaces(T,scene,false);
 surfaces.quality(false);
 assert.equal(wall.normalMap,null);assert.equal(wall.envMap,null);
 surfaces.maps.push(...Array.from({length:4},()=>new T.Texture()));
 surfaces.quality(true);
 assert.equal(wall.normalMap,normal);assert.equal(wall.envMap,env);
 const shader={uniforms:{},fragmentShader:'#include <normal_fragment_maps>\n#include <lights_fragment_maps>'};
 curb.onBeforeCompile(shader,{});
 assert.ok(shader.fragmentShader.includes('klUV'));
 assert.ok(!shader.fragmentShader.includes('getIBLIrradiance'));
 const dry=wetRoads(scene);
 assert.equal(curb.roughness,.27);assert.equal(curb.envMapIntensity,1.18);
 dry();assert.equal(curb.roughness,.86);assert.equal(curb.envMapIntensity,1);
 surfaces.dispose();
});

test('road paint retains local transforms and skips dynamic siblings',()=>{
 const group=new T.Group(),paint=new T.MeshBasicMaterial({name:'gate road paint'});
 for(let i=0;i<4;i++){
  const arrow=new T.Mesh(new T.PlaneGeometry(),paint);
  arrow.position.x=i;arrow.userData.dynamic=i===3;group.add(arrow);
 }
 assert.equal(mergeGatePaint(T,group,mergeGeometries),2);
 assert.equal(group.children.length,2);
 const box=new T.Box3().setFromObject(group.children[1]);
 assert.equal(box.min.x,-.5);assert.equal(box.max.x,2.5);
});

test('one visible skin per procedural actor, articulated by original hip pivot',()=>{
 for(const role of ['student','guard','violator']){
  const model=guardModel({role}),hip=model.getObjectByName('Hips');
  const visible=[];model.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  assert.equal(visible.length,1);
  const [skin]=visible;
  const vertex=()=>skin.applyBoneTransform(0,new T.Vector3().fromBufferAttribute(skin.geometry.attributes.position,0));
  const before=vertex();hip.position.x+=.22;model.updateMatrixWorld(true);
  assert.ok(Math.abs(vertex().x-before.x-.22)<1e-5);
 }
});

test('rolling budget responds to sustained uneven pacing but ignores isolated stalls',()=>{
 const budget=frameBudget();
 for(let i=0;i<180;i++)budget.sample(i===83?260:16);
 assert.equal(budget.tier,0);
 for(let i=0;i<94;i++)budget.sample(i%3===0?31:19);
 assert.equal(budget.tier,1);
});
