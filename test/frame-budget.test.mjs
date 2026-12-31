import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {frameBudget,baseRatio,tileTerrain,terrainRange,cacheReflection} from '../src/frame-budget.mjs';
import {flightLighting,matchEntryLight,createTourWeather} from '../src/tour-weather.mjs';

test('Walking, free flight and a new guided flight use the same settings at entry',()=>{
 for(const evening of [true,false]){
  const tour=createTourWeather();
  tour.select('speed',1.25);matchEntryLight(tour,evening);
  assert.deepEqual(flightLighting(evening,tour.mix),flightLighting(evening,null));
  assert.equal(tour.mix.speed,1.25);
  assert.equal(tour.target.period,evening?'dusk':'day');
  tour.select('period','night');tour.select('weather','rain');
  tour.step(.03,true);
  const custom=flightLighting(evening,tour.mix);
  assert(!custom.glow&&custom.wx.night===1&&custom.wx.rain===1);
 }
});
test('Resolution budget ignores outliers, adjusts with hysteresis and keeps native capture',()=>{
 assert.equal(baseRatio(1920,1080,1,false),1);
 assert.equal(baseRatio(3840,2160,1,false,true),1);
 assert(baseRatio(3840,2160,1,false)<1);
 const q=frameBudget(),step=(n,ms)=>{for(let i=0;i<n;i++)q.sample(ms)};
 step(80,16);step(8,36);q.sample(1600);step(40,16);
 assert.equal(q.scale,1);step(33,36);assert.equal(q.scale,.90);
 step(800,29);assert.equal(q.scale,.71);step(30,16);assert.equal(q.scale,.71);
 step(800,16);assert.equal(q.scale,1);
});
test('Render tiles share the graded vertices and preserve each terrain triangle',()=>{
 const scene=new T.Scene(),geo=new T.PlaneGeometry(900,760,83,73);
 geo.rotateX(-Math.PI/2);
 const m=new T.Mesh(geo,new T.MeshBasicMaterial());m.name='V7 · terrain mesh';scene.add(m);
 assert(tileTerrain(T,scene)>1);
 const tiles=scene.children[0].children,faces=[];
 for(const t of tiles){
  assert.equal(t.geometry.attributes.position,geo.attributes.position);
  faces.push(...t.geometry.index.array);
  for(const i of t.geometry.index.array)
   assert(t.geometry.boundingBox.containsPoint(new T.Vector3().fromBufferAttribute(geo.attributes.position,i)));
 }
 const triples=a=>Array.from({length:a.length/3},(_,i)=>[a[i*3],a[i*3+1],a[i*3+2]].join()).sort();
 assert.deepEqual(triples(faces),triples(geo.index.array));
 const update=terrainRange(scene);
 update(0,0,.014);assert(tiles.some(t=>!t.visible)&&tiles.some(t=>t.visible));
 update(0,0,.003);assert(tiles.every(t=>t.visible));
});
test('Planar refresh follows movement, changes to light, captures and elapsed time',()=>{
 let count=0;
 const water=new T.Mesh(),camera=new T.PerspectiveCamera(),state={time:0,blend:0,light:1,force:false};
 water.onBeforeRender=()=>count++;
 cacheReflection(T,water,()=>state);
 const draw=()=>water.onBeforeRender(null,null,camera);
 draw();draw();assert.equal(count,1);camera.position.x+=.1;draw();assert.equal(count,2);
 state.light=0;draw();assert.equal(count,3);state.time=.15;draw();assert.equal(count,4);
 state.force=true;draw();draw();assert.equal(count,6);
});

test('moving reflection reuse is bounded by time, displacement, orientation, projection and era',()=>{
 const water=new T.Mesh(),camera=new T.PerspectiveCamera(),state={time:0,blend:0,light:1,moveInterval:.14};
 let count=0;water.onBeforeRender=()=>count++;
 cacheReflection(T,water,()=>state);
 const draw=dt=>{state.time+=dt;water.onBeforeRender(null,null,camera);};
 draw(0);camera.position.x=.001;draw(1/60);assert.equal(count,1);
 draw(1/60);assert.equal(count,2);
 camera.position.x+=.15;draw(.001);assert.equal(count,3);
 camera.rotation.y+=.05;draw(.001);assert.equal(count,4);
 camera.zoom=1.1;camera.updateProjectionMatrix();draw(.001);assert.equal(count,5);
 state.blend=.02;draw(.001);assert.equal(count,6);
 water.scale.x=2;water.updateMatrixWorld();draw(.001);assert.equal(count,7);
});

test('software budget uses completed GPU fence duration, not suspended-tab outliers',()=>{
 const q=frameBudget();
 assert.equal(q.sampleGpu(1800),false);assert.equal(q.scale,1);
 assert.equal(q.sampleGpu(900),true);assert.equal(q.scale,.9);
 for(let i=0;i<4;i++)q.sampleGpu(400);
 assert.equal(q.scale,.71);
 for(let i=0;i<47;i++)q.sampleGpu(18);
 assert.equal(q.scale,.71);
 assert.equal(q.sampleGpu(18),true);assert.equal(q.scale,.8);
 q.reset();assert.equal(q.sampleGpu(Infinity),false);assert.equal(q.scale,.8);
});

test('nested reflection uses the already updated scene matrices and restores update flag on success and failure',()=>{
 const renderer={isWebGLRenderer:true},scene=new T.Scene(),water=new T.Mesh(),camera=new T.PerspectiveCamera();
 let calls=0;
 water.onBeforeRender=()=>{calls++;assert.equal(scene.matrixWorldAutoUpdate,false);if(calls===2)throw Error('render failure');};
 cacheReflection(T,water,()=>({time:0,blend:0,light:0,force:true}));
 water.onBeforeRender(renderer,scene,camera);
 assert.equal(scene.matrixWorldAutoUpdate,true);
 assert.throws(()=>water.onBeforeRender(renderer,scene,camera),/render failure/);
 assert.equal(scene.matrixWorldAutoUpdate,true);
 assert.equal(calls,2);
});

test('Sustained slow walking gets an early response without chasing hitch frames or rapid resizes',()=>{
 const q=frameBudget();
 const feed=(ms,frames)=>Array.from({length:frames},()=>q.sample(ms)).filter(Boolean).length;
 for(let i=0;i<12;i++){q.sample(90);feed(16,4);}
 assert.equal(q.scale,1);
 feed(33,11);assert.equal(q.scale,1);
 assert(q.sample(33));assert.equal(q.scale,.90);
 assert.equal(feed(80,22),0);
 assert.equal(feed(80,8),1);assert.equal(q.scale,.71);
 assert.equal(feed(16,180),0);assert.equal(q.scale,.71);
 feed(16,700);assert.equal(q.scale,1);

 const cold=frameBudget();
 for(let i=0;i<7;i++)assert(!cold.sample(75));
 assert(cold.sample(75));assert.equal(cold.scale,.8);
 cold.reset();assert.equal(cold.scale,.8);
 for(let i=0;i<7;i++)assert(!cold.sample(75));
 assert(!cold.sample(900));assert(!cold.sample(75));assert.equal(cold.scale,.8);
});
