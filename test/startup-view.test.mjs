import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareStartupView,warmCampusIdle,clearStartupWarmup,shadowProgramMaterial} from '../src/startup-view.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';

function fixture(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,30);
 const canvas=new EventTarget(),gl={canvas,isContextLost:()=>false};
 const old=new T.WebGLRenderTarget(2,2);
 const renderer={target:old,getContext:()=>gl,getRenderTarget(){return this.target},setRenderTarget(t){this.target=t}};
 return {scene,camera,gl,old,renderer};
}
test('warm the visible camera only and leave the film target, parents and transforms intact',async()=>{
 const {scene,camera,old,renderer}=fixture();
 const mesh=()=>{const o=new T.Mesh(new T.BoxGeometry());o.position.z=-4;scene.add(o);return o};
 const visible=mesh(),metal=mesh(),hidden=mesh(),culled=mesh(),behind=mesh();
 metal.material.envMap=new T.Texture();
 hidden.visible=false;culled.layers.disableAll();behind.position.z=6;
 const original=[...scene.children];
 let disposed=false;
 renderer.compileAsync=async (view,cam,world)=>{
  assert.equal(world,scene);assert.equal(cam,camera);
  assert.deepEqual(view.children,[metal,visible]);
  assert.equal(visible.parent,scene);
  assert.equal(renderer.target.width,1);
  renderer.target.addEventListener('dispose',()=>{disposed=true});
 };
 await prepareStartupView(T,renderer,scene,camera,true);
 assert.ok(disposed);assert.equal(renderer.target,old);
 assert.deepEqual(scene.children,original);
});
test('a compilation error or a lost graphics context cannot strand the startup render target',async()=>{
 const {scene,camera,renderer,old,gl}=fixture();
 renderer.compileAsync=()=>{throw Error('compiler')};
 await assert.rejects(prepareStartupView(T,renderer,scene,camera,true),/compiler/);
 assert.equal(renderer.target,old);
 renderer.compileAsync=()=>new Promise(()=>{});
 const ready=prepareStartupView(T,renderer,scene,camera,false);
 gl.canvas.dispatchEvent(new Event('webglcontextlost'));
 await ready;assert.equal(renderer.target,old);
 gl.isContextLost=()=>true;
 renderer.compileAsync=()=>assert.fail('lost context');
 await prepareStartupView(T,renderer,scene,camera,false);
});
test('street sectors share immutable textures, with isolated materials and tier settings',()=>{
 function surfaces(lite){
  const scene=new T.Group(),w=roadWriter(T,{scene,lite});
  for(const mode of [0,1])w.face([[0,0,0],[0,0,1],[1,0,1]],0xffffff,mode);
  w.finish();return scene.children.map(o=>o.material);
 }
 const [road,metal]=surfaces(false),[next,other]=surfaces(false),[low]=surfaces(true);
 assert.notEqual(road,next);assert.equal(road.map,next.map);assert.equal(road.bumpMap,next.bumpMap);
 assert.equal(metal.map,other.map);assert.equal(low.bumpMap,null);
 assert.equal(low.map.anisotropy,2);assert.equal(road.map.anisotropy,8);
 assert.equal(road.map.colorSpace,T.SRGBColorSpace);assert.equal(road.bumpMap.colorSpace,T.NoColorSpace);
});

test('startup batches share texture uploads and exclude hidden maps and render targets',async()=>{
 const {scene,camera,old,renderer}=fixture(),uploads=[];
 const map=new T.Texture({width:1,height:1}),target=new T.WebGLRenderTarget(1,1);
 const geometry=new T.BoxGeometry();
 for(let i=0;i<80;i++){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({map,roughnessMap:target.texture}));
  mesh.position.z=-3;scene.add(mesh);
 }
 const hidden=new T.Mesh(geometry,new T.MeshStandardMaterial({map:new T.Texture({width:1,height:1})}));
 hidden.visible=false;scene.add(hidden);
 const queued=new Set();
 renderer.compile=batch=>batch.children.forEach(o=>queued.add(o));
 renderer.compileAsync=async view=>assert.deepEqual([...queued],view.children);
 renderer.initTexture=texture=>{assert.equal(renderer.target,old);uploads.push(texture);};
 await prepareStartupView(T,renderer,scene,camera,true);
 assert.equal(queued.size,80);
 assert.deepEqual(uploads,[map]);
});

test('pool normal and reflection maps warm once; idle compilation keeps different surface programs',async()=>{
 const {scene,camera,renderer}=fixture();
 const image={width:1,height:1},map=new T.Texture(image),normalMap=new T.Texture(image);
 const envMap=new T.CubeTexture(Array(6).fill(image)),roughnessMap=new T.Texture(image);
 const geo=new T.PlaneGeometry(1,1);
 const meshes=[{map},{map,normalMap},{map,roughnessMap},{map,envMap},{map,normalMap}].map(params=>{
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial(params));
  mesh.position.z=-4;scene.add(mesh);return mesh;
 });
 // The sky map is deliberately on a hidden era mesh: the initial visible
 // camera must skip it, and the idle pass must subsequently queue it once.
 meshes[3].visible=false;
 const uploads=[],programs=[];
 renderer.compileAsync=async()=>{};
 renderer.initTexture=texture=>uploads.push(texture);
 renderer.compile=batch=>programs.push(...batch.children);
 await prepareStartupView(T,renderer,scene,camera,false);
 assert.deepEqual(uploads,[map,normalMap,roughnessMap]);
 await warmCampusIdle(T,renderer,scene,camera,false,{priorityRoots:[meshes[3]]});
 assert.deepEqual(uploads,[map,normalMap,roughnessMap,envMap]);
 assert.deepEqual(programs,[meshes[3],meshes[0],meshes[1],meshes[2]]);
 assert.equal(meshes[3].visible,false);
});


test('real-renderer preparation warms directional shadow-caster variants outside the walk frustum without changing scene state',async()=>{
 const {scene,camera,old,renderer}=fixture();
 scene.fog=new T.FogExp2(0xffffff,.01);
 const light=new T.DirectionalLight(0xffffff,2);
 light.position.set(0,12,10);light.castShadow=true;
 Object.assign(light.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:.1,far:60});
 light.shadow.camera.updateProjectionMatrix();scene.add(light,light.target);
 renderer.info={programs:[]};renderer.shadowMap={enabled:true,type:T.BasicShadowMap};
 let uniforms=0,attributes=0;
 const samples=[];
 renderer.compile=(view,cam,world)=>{
  assert.equal(cam,camera);
  assert.equal(world.children.filter(o=>o.isLight).length,1);
  for(const o of view.children){
   samples.push({material:o.material,depth:o.material.isMeshDepthMaterial,instanced:!!o.isInstancedMesh,fog:world.fog,target:renderer.target});
   renderer.info.programs.push({isReady:()=>true,getUniforms(){uniforms++;},getAttributes(){attributes++;}});
  }
 };
 renderer.compileAsync=()=>assert.fail('real renderer must not eagerly recompile the full camera view');
 const geo=new T.BoxGeometry(),map=new T.Texture({width:1,height:1}),cutout=new T.Texture({width:2,height:2});
 const m=new T.MeshStandardMaterial({map});
 const front=new T.Mesh(geo,m);front.position.z=-4;front.castShadow=true;scene.add(front);
 const outside=new T.InstancedMesh(geo,new T.MeshStandardMaterial({alphaMap:cutout,alphaTest:.35,side:T.DoubleSide}),1);
 outside.setMatrixAt(0,new T.Matrix4().makeTranslation(10,0,-4));outside.castShadow=true;scene.add(outside);
 const hidden=new T.Mesh(geo,new T.MeshStandardMaterial({map:new T.Texture({width:3,height:3})}));
 hidden.position.z=-4;hidden.visible=false;hidden.castShadow=true;scene.add(hidden);
 const uploads=[];renderer.initTexture=t=>uploads.push(t);
 const savedFog=scene.fog,parents=[front.parent,outside.parent,hidden.parent];
 await prepareStartupView(T,renderer,scene,camera,true,{walking:true});
 assert.equal(renderer.target,old);
 assert.equal(scene.fog,savedFog);
 assert.deepEqual([front.parent,outside.parent,hidden.parent],parents);
 assert.ok(samples.some(x=>!x.depth&&x.material===m));
 const instancedDepth=samples.find(x=>x.depth&&x.instanced);
 assert.ok(instancedDepth,'off-camera shadow caster was not primed');
 assert.equal(instancedDepth.material.alphaTest,.35);
 assert.equal(instancedDepth.material.alphaMap,cutout);
 assert.equal(instancedDepth.material.side,T.DoubleSide);
 assert.equal(instancedDepth.fog,null);
 assert.ok(samples.some(x=>x.depth&&x.material.side===T.BackSide));
 assert.deepEqual(uploads,[map,cutout]);
 assert.equal(uniforms,samples.length);
 assert.equal(attributes,samples.length);
 const count=samples.length;
 await prepareStartupView(T,renderer,scene,camera,true,{walking:true});
 assert.equal(samples.length,count,'warm re-entry must not recompile ready variants');
 assert.deepEqual(uploads,[map,cutout]);
 clearStartupWarmup(renderer);
});

test('shadow warm-up mirrors Three depth material switches without altering source materials',()=>{
 const {renderer}=fixture();renderer.shadowMap={enabled:true,type:T.PCFShadowMap};
 const light=new T.DirectionalLight();
 const map=new T.Texture({width:1,height:1}),source=new T.MeshStandardMaterial({map,side:T.FrontSide,alphaToCoverage:true});
 const mesh=new T.Mesh(new T.BoxGeometry(),source);
 const first=shadowProgramMaterial(T,renderer,mesh,source,light);
 assert.ok(first.isMeshDepthMaterial);
 assert.equal(first.depthPacking,T.BasicDepthPacking);
 assert.equal(first.side,T.BackSide);
 assert.equal(first.alphaTest,.5);
 assert.equal(first.map,map);
 assert.equal(shadowProgramMaterial(T,renderer,mesh,source,light),first);
 assert.equal(source.side,T.FrontSide);
 assert.equal(source.alphaTest,0);
 source.shadowSide=T.FrontSide;
 const override=shadowProgramMaterial(T,renderer,mesh,source,light);
 assert.equal(override.side,T.FrontSide);
 assert.notEqual(override,first);
 let disposed=false;first.addEventListener('dispose',()=>disposed=true);
 clearStartupWarmup(renderer);assert.ok(disposed);
});

test('GPU drain distinguishes actual completion from failure or lost context',async()=>{
 const {drainGpu}=await import('../src/startup-view.mjs');
 const make=(status,lost=false)=>({SYNC_GPU_COMMANDS_COMPLETE:1,TIMEOUT_EXPIRED:2,ALREADY_SIGNALED:3,CONDITION_SATISFIED:4,WAIT_FAILED:5,
  fenceSync:()=>({}),isContextLost:()=>lost,flush(){},clientWaitSync:()=>status,deleteSync(){}});
 assert.equal(await drainGpu(make(3)),true);
 assert.equal(await drainGpu(make(4)),true);
 assert.equal(await drainGpu(make(5)),false);
 assert.equal(await drainGpu(make(3,true)),false);
});
