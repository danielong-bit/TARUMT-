import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusExposure} from '../src/daylight.mjs';
import {filmBudget} from '../src/film-budget.mjs';
import {buildArena} from '../src/arena.mjs';
import {registerNightSigns} from '../src/campus-night-signs.mjs';
import {hangingPlant,shadeVines} from '../src/arena-foliage.mjs';
import {skylineMask} from '../src/kl-skyline.mjs';
import {citySky} from '../src/evening-sky.mjs';
import {installEvening} from '../src/campus-evening.mjs';

test('exposure follows the clock without a jump at midnight',()=>{
 assert.ok(campusExposure(13)<campusExposure(9));
 assert.ok(campusExposure(9)<campusExposure(18.75));
 assert.ok(campusExposure(18.75)<campusExposure(21));
 assert.equal(campusExposure(0),campusExposure(24));
 assert.equal(campusExposure(-3),campusExposure(21));
 for(let i=1;i<=240;i++)assert.ok(Math.abs(campusExposure(i*.1)-campusExposure((i-1)*.1))<.01);
});
test('arena planting varies by bay and keeps the original seeded layout',()=>{
 const plants=Array.from({length:64},(_,i)=>hangingPlant(i,1));
 assert.equal(new Set(plants.map(p=>p.color)).size,4);
 assert.deepEqual(plants[0],hangingPlant(0,1));
 assert.ok(plants.every(p=>Math.abs(p.offset)<.1&&p.length>1.65&&p.length<2.8));
 const g=new T.BufferGeometry(),mat=new T.MeshStandardMaterial();
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(64*16),2));
 shadeVines(T,g,mat,plants);
 assert.equal(g.attributes.color.count,g.attributes.uv.count);
 assert.ok(mat.vertexColors);
});

test('a single slow frame leaves the film alone and recovery is gradual',()=>{
 const budget=filmBudget();
 assert.equal(budget.sample(.04,0),0);
 for(let i=0;i<35;i++)assert.equal(budget.sample(1/60,0),0);
 for(let i=0;i<35;i++)assert.equal(budget.sample(1/52,0),0);
 assert.equal(budget.sample(1/52,0),1);
 for(let i=0;i<179;i++)assert.equal(budget.sample(1/80,0),1);
 assert.equal(budget.sample(1/80,0),0);
 assert.equal(budget.sample(1/40,3),3);
 budget.reset();
 assert.equal(budget.sample(1/60,0),0);
});

test('all four floodlight banks stay visible from the road at night',()=>{
 const scene=new T.Scene(),present=new T.Group(),after=new T.Group();
 const arena=buildArena(T,{scene,present,after,lite:true,highRelief:true,block(){},support(){}});
 const update=registerNightSigns(scene);
 arena.userData.standDetail.visible=false;
 let lamps;
 arena.traverseVisible(o=>{if(o.material?.name==='Arena / Sky Field floodlights')lamps=o;});
 assert.equal(lamps.count,60);
 update(1);assert.ok(lamps.material.emissiveIntensity>2);
 update(0);assert.equal(lamps.material.emissiveIntensity,0);
});
test('KL mask has a paired crown, bridge, single spire, observation deck and beacons',()=>{
 const mask=skylineMask(T),pixel=(x,y,c=0)=>mask.image.data[(y*1024+x)*4+c];
 assert.equal(mask.generateMipmaps,true);
 assert.ok(pixel(318,148)&&pixel(354,148));
 assert.ok(pixel(336,79)&&!pixel(336,101));
 assert.ok(pixel(521,178,3)>190);
 assert.ok(pixel(662,140,2)>190);
 assert.ok(pixel(651,100)&&!pixel(651,84));
 mask.dispose();
});
test('both lighting presets share a single skyline and release it on disposal',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog('#123456',5,500);
 const set=citySky(T,scene),mat=scene.children[0].material;
 const mask=mat.uniforms.uKLProfile.value;
 let disposed=0;mask.addEventListener('dispose',()=>disposed++);
 set(true,.4,false);
 mat.onBeforeRender({},scene);
 assert.equal(mat.uniforms.uKLFog.value,scene.fog.color);
 assert.equal(mat.uniforms.tourNight.value,1);
 set(false,.1,false);
 assert.equal(mat.uniforms.tourNight.value,0);
 assert.equal(mat.uniforms.uKLProfile.value,mask);
 assert.equal(scene.children.length,1);
 mat.dispose();assert.equal(disposed,1);
});
test('warm and cool windows only affect glass and use the existing lighting atlas',()=>{
 const scene=new T.Scene(),wall=new T.MeshStandardMaterial(),glass=wall.clone();
 glass.name='Teaching / glass';
 scene.add(new T.Mesh(new T.BoxGeometry(),[wall,glass]));
 const lighting=installEvening(T,scene,{roads:[],wings:[],gates:[]},()=>0);
 const shader=mat=>{
  const s={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
  mat.onBeforeCompile(s);
  return s;
 };
 const a=shader(wall),b=shader(glass);
 assert.ok(!a.fragmentShader.includes('#define KL_GLASS'));
 assert.ok(b.fragmentShader.includes('#define KL_GLASS'));
 assert.equal(a.uniforms.uAvenues.value,b.uniforms.uAvenues.value);
 lighting.update(1,0);assert.equal(b.uniforms.uEvening.value,1);
 lighting.update(0,0);assert.equal(b.uniforms.uEvening.value,0);
 lighting.dispose();
});
