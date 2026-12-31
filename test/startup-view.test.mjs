import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareStartupView,warmCampusIdle,clearStartupWarmup,shadowProgramMaterial,prepareEraView} from '../src/startup-view.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {viewCells} from '../src/visibility.mjs';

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

// Model r185's per-material renderer properties and GPU fence completion.
// A shared global program is not itself proof that another material has a
// binding; removing a material's properties models dispose/context restore.
function softwareFixture(){
 const {scene,camera,renderer,gl,old}=fixture(),bindings=new WeakMap(),compiled=[],uploaded=[];
 let fences=0;
 Object.assign(gl,{SYNC_GPU_COMMANDS_COMPLETE:1,ALREADY_SIGNALED:2,CONDITION_SATISFIED:3,TIMEOUT_EXPIRED:4,
  fenceSync(){fences++;return {};},clientWaitSync:()=>2,deleteSync(){},flush(){}});
 renderer.info={programs:[]};renderer.shadowMap={enabled:false,type:T.BasicShadowMap};
 renderer.properties={has:m=>bindings.has(m),get(m){if(!bindings.has(m))bindings.set(m,{});return bindings.get(m);}};
 renderer.compileAsync=()=>assert.fail('use real software compile path');
 renderer.compile=batch=>{
  for(const o of batch.children)for(const m of Array.isArray(o.material)?o.material:[o.material]){
   compiled.push({m,transparent:m.transparent,instanced:!!o.isInstancedMesh,target:renderer.target});
   const props=renderer.properties.get(m);
   if(!props.programs){
    const p={isReady:()=>true,getUniforms(){},getAttributes(){}};
    props.programs=new Map([['real binding',p]]);renderer.info.programs.push(p);
   }
  }
 };
 renderer.initTexture=t=>uploaded.push(t);
 return {scene,camera,renderer,gl,old,bindings,compiled,uploaded,fences:()=>fences};
}

test('a sprint warms the next cells without drawing them, uploading their maps or changing live masks',async()=>{
 const {scene,camera,renderer,compiled,uploaded}=softwareFixture();
 const box=new T.BoxGeometry(.3,.3,.3);
 const add=(x,z,visible=true)=>{
  const mesh=new T.Mesh(box,new T.MeshStandardMaterial({map:new T.Texture()}));
  mesh.position.set(x,0,z);mesh.visible=visible;scene.add(mesh);return mesh;
 };
 const near=add(0,-5),inside=add(0,-72),behind=add(0,72),hidden=add(0,-60,false);
 const cells=viewCells(T,[scene],false);
 cells(0,0);
 const ahead=cells.ahead(0,0,0,50);
 assert.ok(ahead.has(inside)&&!ahead.has(near)&&!ahead.has(behind));
 inside.material.flatShading=true;
 hidden.material.vertexColors=true;
 const result=await prepareStartupView(T,renderer,scene,camera,true,{walking:true,ahead});
 assert.equal(result.ready,true);
 assert.ok(compiled.some(o=>o.m===inside.material));
 assert.ok(!compiled.some(o=>o.m===hidden.material||o.m===behind.material));
 assert.ok(!uploaded.includes(inside.material.map));
 assert.equal(inside.layers.mask,0);
 cells(0,-40);
 assert.equal(inside.layers.mask,1);
});

test('software startup collapses repeated props but preserves material identity and layout',async()=>{
 const {scene,camera,renderer,compiled}=softwareFixture();
 const geo=new T.BoxGeometry(),shared=new T.MeshStandardMaterial(),separate=shared.clone();
 for(let i=0;i<150;i++){
  const prop=new T.Mesh(geo,shared);prop.position.z=-5;scene.add(prop);
 }
 const receiver=new T.Mesh(geo,shared);receiver.receiveShadow=true;receiver.position.z=-5;
 const instance=new T.InstancedMesh(geo,shared,1);instance.position.z=-5;
 const clone=new T.Mesh(geo,separate);clone.position.z=-5;scene.add(receiver,instance,clone);
 await prepareStartupView(T,renderer,scene,camera,true,{software:true,walking:true});
 assert.equal(compiled.filter(o=>o.m===shared&&!o.instanced).length,2);
 assert.equal(compiled.filter(o=>o.m===shared&&o.instanced).length,1);
 assert.equal(compiled.filter(o=>o.m===separate).length,1);
});

test('software startup keeps off-camera cutout shadows and defers their colour until visible',async()=>{
 const {scene,camera,renderer,compiled}=softwareFixture();
 renderer.shadowMap.enabled=true;
 const light=new T.DirectionalLight();light.position.set(0,12,10);light.castShadow=true;scene.add(light,light.target);
 Object.assign(light.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:.1,far:60});light.shadow.camera.updateProjectionMatrix();
 const alpha=new T.Texture({width:2,height:2});
 const outside=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({alphaMap:alpha,alphaTest:.3}));
 outside.position.set(10,0,-4);outside.castShadow=true;scene.add(outside);
 const prepare=()=>prepareStartupView(T,renderer,scene,camera,true,{software:true,walking:true});
 await prepare();
 assert.ok(!compiled.some(o=>o.m===outside.material));
 assert.ok(compiled.some(o=>o.m.isMeshDepthMaterial&&o.m.alphaMap===alpha));
 camera.lookAt(outside.position);await prepare();
 assert.ok(compiled.some(o=>o.m===outside.material));
});

test('a visible mirror warms the reflected view on its own linear target',async()=>{
 const {scene,camera,renderer,compiled}=softwareFixture();
 const mirror=new T.Mesh(new T.PlaneGeometry(4,4));mirror.position.z=-4;
 const behind=new T.Mesh(new T.BoxGeometry());behind.position.z=3;scene.add(mirror,behind);
 const prepare=()=>prepareStartupView(T,renderer,scene,camera,false,{software:true,walking:true,reflection:mirror});
 mirror.visible=false;await prepare();assert.ok(!compiled.some(o=>o.m===behind.material));
 mirror.visible=true;await prepare();
 assert.ok(compiled.some(o=>o.m===mirror.material&&!o.target));
 assert.ok(compiled.some(o=>o.m===behind.material&&o.target));
});

test('software warm reentry skips only ready material bindings; unchanged lighting uniforms need no GPU fence',async()=>{
 const {scene,camera,renderer,gl,bindings,compiled,uploaded,fences,old}=softwareFixture();
 const geo=new T.BoxGeometry(),map=new T.Texture({width:1,height:1}),envMap=new T.CubeTexture(Array(6).fill({width:1,height:1}));
 const m=new T.MeshStandardMaterial({map,envMap}),front=new T.Mesh(geo,m);front.position.z=-4;scene.add(front);
 const light=new T.DirectionalLight(0xffffff,1);scene.add(light);scene.fog=new T.FogExp2(0xffffff,.01);
 const prepare=(offscreen=true)=>prepareStartupView(T,renderer,scene,camera,offscreen,{software:true});
 const count=()=>({compiled:compiled.length,uploaded:uploaded.length,fences:fences()});
 await prepare();const initial=count();assert.ok(initial.compiled&&initial.fences);assert.equal(initial.uploaded,2);
 light.intensity=0;light.color.set('#77aaff');scene.fog.density=.012;m.color.set('#557766');m.roughness=.7;
 await prepare();assert.deepEqual(count(),initial,'uniform-only time/weather changes must not recompile or fence');
 // Texture bytes can change with no shader feature change. Real upload still
 // needs a final fence, but it must not bind the unchanged material again.
 map.needsUpdate=true;await prepare();assert.equal(compiled.length,initial.compiled);assert.equal(uploaded.length,initial.uploaded+1);assert(fences()>initial.fences);
 let before=compiled.length;
 m.transparent=true;await prepare();assert(compiled.length>before,'transparent variant must compile even without version change');
 before=compiled.length;m.defines={NEW_FEATURE:1};m.needsUpdate=true;await prepare();assert(compiled.length>before,'material defines/version change must compile');
 before=compiled.length;geo.setAttribute('uv1',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));await prepare();assert(compiled.length>before,'new vertex attribute layout must compile');
 before=compiled.length;front.receiveShadow=true;await prepare();assert(compiled.length>before,'shadow-receiver feature change must compile');
 before=compiled.length;envMap.needsUpdate=true;await prepare();assert(compiled.length>before,'changed environment image may need PMREM work');
 before=compiled.length;scene.add(new T.PointLight(0xffffff,0));await prepare();assert(compiled.length>before,'zero-intensity light still changes shader layout');
 before=compiled.length;const instance=new T.InstancedMesh(geo,m,1);instance.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,-5));scene.add(instance);
 await prepare();assert(compiled.slice(before).some(o=>o.instanced),'same material needs the distinct instanced vertex program');
 before=compiled.length;const separate=m.clone(),second=new T.Mesh(geo,separate);second.position.z=-6;scene.add(second);
 await prepare();assert(compiled.slice(before).some(o=>o.m===separate),'global shader match cannot stand in for a new material binding');
 before=compiled.length;await prepare(false);assert(compiled.length>before,'display output target needs its own binding');
 before=compiled.length;bindings.delete(separate);await prepare(false);assert(compiled.slice(before).some(o=>o.m===separate),'disposed renderer property map must not be treated as ready');
 // Failed GPU completion cannot license a future zero-work fast return.
 gl.WAIT_FAILED=5;gl.clientWaitSync=()=>gl.WAIT_FAILED;m.alphaHash=true;await prepare(false);
 before=compiled.length;gl.clientWaitSync=()=>gl.ALREADY_SIGNALED;await prepare(false);assert(compiled.length>before,'failed fence demands full retry');
 before=compiled.length;clearStartupWarmup(renderer);await prepare(false);assert(compiled.length>before,'context-restore reset invalidates warm bindings');
 assert.equal(renderer.target,old);
});

test('software directional depth checkpoint and explicit/ShaderMaterial textures remain version-safe',async()=>{
 const {scene,camera,renderer,compiled,uploaded,fences}=softwareFixture();
 renderer.shadowMap.enabled=true;
 const light=new T.DirectionalLight(0xffffff,2);light.position.set(0,12,10);light.castShadow=true;scene.add(light,light.target);
 Object.assign(light.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:.1,far:60});light.shadow.camera.updateProjectionMatrix();
 const geo=new T.BoxGeometry(),alpha=new T.Texture({width:2,height:2}),map=new T.Texture({width:1,height:1}),shared=new T.DataTexture(new Uint8Array(4),1,1);
 const m=new T.MeshStandardMaterial({map,alphaMap:alpha,alphaTest:.3}),mesh=new T.Mesh(geo,m);mesh.castShadow=true;mesh.position.z=-4;scene.add(mesh);
 const uniformTex=new T.Texture({width:1,height:1}),renderTarget=new T.WebGLRenderTarget(1,1);
 const shader=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{grain:{value:uniformTex},shared:{value:shared},buffer:{value:renderTarget.texture}}}));shader.position.z=-5;scene.add(shader);
 const hiddenTex=new T.Texture({width:1,height:1}),hidden=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{hidden:{value:hiddenTex}}}));hidden.visible=false;scene.add(hidden);
 const prepare=()=>prepareStartupView(T,renderer,scene,camera,true,{software:true,walking:true,textures:[shared,shared,map,renderTarget.texture]});
 await prepare();assert(compiled.some(o=>o.m.isMeshDepthMaterial));assert.deepEqual(new Set(uploaded),new Set([shared,map,alpha,uniformTex]));assert.equal(uploaded.length,4);
 const count=compiled.length,initialFences=fences();await prepare();assert.equal(compiled.length,count);assert.equal(fences(),initialFences);assert.equal(uploaded.length,4);
 uniformTex.needsUpdate=true;shared.needsUpdate=true;await prepare();assert.equal(compiled.length,count);assert.equal(uploaded.length,6);assert(fences()>initialFences);
 m.alphaTest=0;await prepare();assert(compiled.slice(count).some(o=>o.m===m));assert(compiled.slice(count).some(o=>o.m.isMeshDepthMaterial&&o.m.alphaTest===0));
 clearStartupWarmup(renderer);renderTarget.dispose();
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

test('idle linker does not query program 2 when looking starts during program 1',async()=>{
 const {scene,camera,renderer}=fixture();
 scene.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()));
 renderer.info={programs:[]};
 let busy=false,queried=0;
 renderer.compile=()=>{
  if(renderer.info.programs.length)return;
  renderer.info.programs.push(
   {isReady:()=>true,getUniforms(){assert.equal(busy,false);queried++;busy=true;setTimeout(()=>{busy=false;},135);}},
   {isReady:()=>true,getUniforms(){assert.equal(busy,false);queried++;}}
  );
 };
 await warmCampusIdle(T,renderer,scene,camera,false,{software:true,isBusy:()=>busy});
 assert.equal(queried,2);
});

test('era warm prepares actual transition and settled material/depth and texture bindings without live phase mutation',async()=>{
 const {scene,camera,renderer,compiled,uploaded,fences,old}=softwareFixture();
 const present=new T.Group(),after=new T.Group();scene.add(present,after);after.visible=false;
 renderer.shadowMap.enabled=true;
 const light=new T.DirectionalLight(0xffffff,2);light.position.set(0,12,10);light.castShadow=true;scene.add(light,light.target);
 Object.assign(light.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:.1,far:60});light.shadow.camera.updateProjectionMatrix();
 const geo=new T.BoxGeometry(),map=new T.Texture({width:1,height:1}),shadowMap=new T.Texture({width:1,height:1});
 const phaseMaterial=()=>{const m=new T.MeshStandardMaterial({map});m.userData.phaseWasOpaque=true;return m;};
 const a=phaseMaterial(),b=phaseMaterial();b.transparent=true;
 const mesh=(root,m,x=0,z=-4)=>{const o=new T.Mesh(geo,m);root.add(o);o.position.set(x,0,z);return o;};
 const first=mesh(present,a),second=mesh(after,b);
 const caster=mesh(after,new T.MeshStandardMaterial({alphaMap:shadowMap,alphaTest:.4}),12,-4);caster.castShadow=true;
 const hidden=mesh(after,new T.MeshStandardMaterial());hidden.visible=false;
 const prepare=()=>prepareEraView(T,renderer,scene,camera,true,{present,after,software:true});
 const r=await prepare();
 assert.equal(r.ready,true);assert.equal(r.drained,true);assert.ok(r.submitted>0);
 assert(compiled.some(o=>o.m===a&&o.transparent===true),'current opaque material needs a crossfade variant');
 assert(compiled.some(o=>o.m===b&&o.transparent===true));
 assert(compiled.some(o=>o.m===b&&o.transparent===false),'settled target must be opaque');
 assert(compiled.some(o=>o.m.isMeshDepthMaterial),'off-camera actual caster must have its depth variant');
 assert(!compiled.some(o=>o.m===hidden.material),'hidden child must stay hidden');
 assert.deepEqual(new Set(uploaded),new Set([map,shadowMap]));
 assert.deepEqual([present.visible,after.visible,a.transparent,b.transparent,hidden.visible],[true,false,false,true,false]);
 assert.equal(first.parent,present);assert.equal(second.parent,after);assert.equal(renderer.target,old);
 const previous=[compiled.length,uploaded.length,fences()];
 const repeat=await prepare();assert.equal(repeat.ready,true);assert.equal(repeat.submitted,0);
 assert.deepEqual([compiled.length,uploaded.length,fences()],previous,'revisit has no new commands or fence');
 const {createEraMaterials}=await import('../src/era-materials.mjs');
 const apply=createEraMaterials([a],[b]);apply(0);apply(.5);apply(1);
 present.visible=false;after.visible=true;
 const shifted=await prepare();
 assert.equal(shifted.ready,true);assert.equal(shifted.submitted,0,'real phase boundary should not invalidate prepared variants');
 map.needsUpdate=true;const reupload=await prepare();assert.equal(reupload.ready,true);assert.equal(reupload.uploaded,1);
 b.needsUpdate=true;const changed=await prepare();assert.equal(changed.ready,true);assert(changed.submitted>0);
});

test('era warm cancellation drains submitted work, retains flags/target and never publishes readiness',async()=>{
 const {scene,camera,renderer,compiled,fences,old}=softwareFixture();
 const present=new T.Group(),after=new T.Group();after.visible=false;scene.add(present,after);
 const m=new T.MeshStandardMaterial();m.userData.phaseWasOpaque=true;
 const o=new T.Mesh(new T.BoxGeometry(),m);o.position.z=-4;present.add(o);
 let cancelled=false;const original=renderer.compile;
 renderer.compile=(...args)=>{original(...args);cancelled=true;};
 const r=await prepareEraView(T,renderer,scene,camera,true,{present,after,isStopped:()=>cancelled});
 assert.equal(r.ready,false);assert.equal(r.reason,'cancelled');assert.equal(r.drained,true);
 assert(r.submitted>0&&compiled.length>0&&fences()>0);assert.equal(m.transparent,false);assert.equal(renderer.target,old);
 renderer.compile=original;
 const retry=await prepareEraView(T,renderer,scene,camera,true,{present,after});assert.equal(retry.ready,true);
 assert(retry.submitted>0,'cancelled preparation must not publish ready bindings');
});

test('day startup checkpoint survives hidden-era temporary variants and unrelated edits still invalidate',async()=>{
 const {scene,camera,renderer,compiled,uploaded,fences,old}=softwareFixture();
 const present=new T.Group(),after=new T.Group();scene.add(present,after);after.visible=false;
 const dayMat=new T.MeshStandardMaterial({map:new T.Texture({width:1,height:1})}),afterMat=new T.MeshStandardMaterial();
 dayMat.userData.phaseWasOpaque=afterMat.userData.phaseWasOpaque=true;
 afterMat.transparent=true;
 const geo=new T.BoxGeometry();
 for(const [root,m] of [[present,dayMat],[after,afterMat]]){
  const o=new T.Mesh(geo,m);root.add(o);o.position.z=-4;
 }
 const startup=()=>prepareStartupView(T,renderer,scene,camera,true,{software:true,walking:true});
 const counters=()=>[compiled.length,uploaded.length,fences()];
 await startup();
 const first=counters();assert.ok(first[0]&&first[1]&&first[2]);
 const prepared=await prepareEraView(T,renderer,scene,camera,true,{present,after,software:true});
 assert.equal(prepared.ready,true);assert.ok(dayMat.version>=2,'both temporary phase flips actually happened');
 const afterWarm=counters();
 await startup();
 assert.deepEqual(counters(),afterWarm,'regular day entry must retain its already-prepared variant');
 assert.equal(dayMat.transparent,false);assert.equal(afterMat.transparent,true);assert.equal(renderer.target,old);
 dayMat.needsUpdate=true;await startup();assert(compiled.length>afterWarm[0],'external edits still invalidate day entry binding');
});
