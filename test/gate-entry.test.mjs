import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {gateDive} from '../src/overview/walk-entry.mjs';
import {gateStartup} from '../src/overview/gate-startup.mjs';
import {expectGate,beginGate,endGate,preparingGate} from '../src/startup-idle.mjs';
import {prepareStartupView,warmCampusIdle} from '../src/startup-view.mjs';
import {queueRigDraw,flushRigDraw} from '../src/startup-rig.mjs';

test('hidden first rig draw preserves the live actor, viewport and pending shadows even on failure',()=>{
 const rig=new T.Group(),skin=new T.SkinnedMesh(),scene=new T.Scene(),camera=new T.Camera();
 rig.add(skin,new T.Mesh());
 const original=new T.Vector4(3,4,200,300),rect=original.clone(),target={};
 let bound=target,clipped=false;
 const renderer={
  isWebGLRenderer:true,shadowMap:{autoUpdate:true,needsUpdate:true},
  getRenderTarget:()=>bound,setRenderTarget:t=>{bound=t;},
  getScissor:v=>v.copy(rect),getScissorTest:()=>clipped,
  getViewport:v=>v.copy(original),setViewport(){},
  setScissor:(v,...args)=>v.isVector4?rect.copy(v):rect.set(v,...args),
  setScissorTest:v=>{clipped=v;},
  render(s){
   assert.equal(s.children.length,1);
   assert.equal(s.children[0].geometry,skin.geometry);
   assert.equal(s.children[0].frustumCulled,false);
   assert.equal(this.shadowMap.needsUpdate,false);
   assert.equal(clipped,true);
   assert.equal(rect.z,32);
   throw Error('draw interrupted');
  }
 };
 queueRigDraw(renderer,scene,rig);
 assert.equal(bound,target);
 assert.throws(()=>flushRigDraw(T,renderer,camera),/draw interrupted/);
 assert.doesNotThrow(()=>flushRigDraw(T,renderer,camera));
 assert.equal(skin.parent,rig);
 assert.equal(scene.children.length,0);
 assert.equal(scene.matrixWorldAutoUpdate,true);
 assert.equal(bound,target);
 assert.equal(clipped,false);
 assert.deepEqual(rect,original);
 assert.deepEqual(renderer.shadowMap,{autoUpdate:true,needsUpdate:true});
});

function race(){
 const events=[];
 let arrived;
 const camera={
  approach(point,done){events.push(point.arrival);arrived=done;},
  async capture(call){events.push('fresh');call();}
 };
 const dive=gateDive(camera,{arrival:'gate-1'},()=>events.push('waiting'));
 assert.deepEqual(events,['gate-1']);
 return {events,arrived,dive,ready:()=>dive.ready(()=>events.push('landed'),assert.fail)};
}
test('immediate Gate 1 dive uses the final draw when the game is ready first',()=>{
 const {events,ready,arrived}=race();
 ready();assert.deepEqual(events,['gate-1']);
 arrived();assert.deepEqual(events,['gate-1','landed']);
});
test('cold arrival captures a fresh frame after actual preparation',()=>{
 const {events,ready,arrived}=race();
 arrived();assert.deepEqual(events,['gate-1','waiting']);
 ready();assert.deepEqual(events,['gate-1','waiting','fresh','landed']);
});
test('a cancelled arrival cannot enter a newer request in either ordering',()=>{
 const first=race(),second=race();
 first.ready();first.dive.stop();first.arrived();
 second.arrived();second.dive.stop();second.ready();
 assert.deepEqual(first.events,['gate-1']);
 assert.deepEqual(second.events,['gate-1','waiting']);
});

test('Gate 1 primes a full turn and only the shaders on the path ahead before showing the map',async()=>{
 const world=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,200);
 const geometry=new T.BoxGeometry(),map=new T.Texture({width:8,height:8});
 const front=new T.Mesh(geometry,new T.MeshStandardMaterial());
 const back=new T.Mesh(geometry,new T.MeshLambertMaterial({map}));
 const next=new T.Mesh(geometry,new T.MeshPhongMaterial({map:new T.Texture({width:8,height:8})}));
 const hidden=new T.Mesh(geometry,new T.MeshBasicMaterial());
 front.position.z=-8;back.position.z=8;next.layers.disableAll();hidden.visible=false;
 world.add(front,back,next,hidden);
 const compiled=[],uploaded=[],gl={isContextLost:()=>false,ALREADY_SIGNALED:1,
  fenceSync:()=>({}),clientWaitSync:()=>1,deleteSync(){},flush(){}};
 const renderer={getContext:()=>gl,getRenderTarget:()=>null,setRenderTarget(){},
  info:{programs:[]},shadowMap:{enabled:false},compileAsync(){assert.fail('unexpected legacy path');},
  compile(view){compiled.push(...view.children.map(o=>o.material));},initTexture(t){uploaded.push(t);}};
 expectGate(renderer);
 const startup=gateStartup({enabled:true,renderer,loading:{progress(){}},boot(){},request(){}});
 startup.start();
 let preparing;
 const ready=startup.prepare({fit(){
  preparing=prepareStartupView(T,renderer,world,camera,true,{walking:true,ahead:new Set([next])});
 }});
 await Promise.resolve();
 assert.equal((await preparing).ready,true);
 assert.deepEqual(compiled,[front.material,back.material,next.material]);
 assert.deepEqual(uploaded,[map]);
 assert.equal(back.parent,world);assert.equal(next.layers.mask,0);assert.equal(hidden.visible,false);
 assert.equal(startup.reveal(),true);
 await ready;
 beginGate(renderer);
 compiled.length=0;
 await prepareStartupView(T,renderer,world,camera,true,{walking:true});
 assert.deepEqual(compiled,[]);
 assert.deepEqual(uploaded,[map]);
 endGate(renderer,true);
});

test('Block B turn warms hidden junction shaders without drawing fixtures or pulling distant maps forward',async()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.1,400);
 const far=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial());
 far.position.z=150;
 const hidden=new T.Group();hidden.visible=false;
 const map=new T.Texture({width:64,height:64});
 const glass=new T.Mesh(far.geometry,new T.MeshStandardMaterial({map}));
 glass.userData.warmWalk=true;glass.layers.disableAll();
 const seat=new T.InstancedMesh(far.geometry,new T.MeshStandardMaterial(),2);
 seat.userData.warmWalk=true;
 const shuttle=new T.Mesh(far.geometry,new T.MeshBasicMaterial({map}));
 shuttle.name='Shuttle / curved panorama glazing';
 const tree=new T.InstancedMesh(far.geometry,new T.MeshStandardMaterial({map,name:'Teaching / leaf'}),2);
 hidden.add(glass,seat,shuttle,tree);scene.add(far,hidden);
 const compiled=[],uploads=[],gl={isContextLost:()=>false,ALREADY_SIGNALED:1,
  fenceSync:()=>({}),clientWaitSync:()=>1,deleteSync(){},flush(){}};
 const renderer={getContext:()=>gl,getRenderTarget:()=>null,setRenderTarget(){},
  info:{programs:[]},extensions:{has:()=>true},shadowMap:{enabled:false},compileAsync(){},
  compile(view){for(const o of view.children)compiled.push(o.material);},initTexture(t){uploads.push(t);}};
 expectGate(renderer);beginGate(renderer,{primeTurn:true});
 const result=await prepareStartupView(T,renderer,scene,camera,false,{walking:true});
 endGate(renderer,true);
 assert.equal(result.ready,true);
 assert.deepEqual(compiled,[glass.material,seat.material,shuttle.material]);
 assert.deepEqual(uploads,[]);
 assert.equal(hidden.visible,false);
 assert.equal(glass.layers.mask,0);
 assert.equal(seat.parent,hidden);
 // Desktop film uses a separate linear shader variant and a wider view.
 compiled.length=0;
 expectGate(renderer);beginGate(renderer,{primeTurn:true});
 const film=await prepareStartupView(T,renderer,scene,camera,true,{walking:true});
 endGate(renderer,true);
 assert.equal(film.ready,true);
 assert.deepEqual(compiled,[glass.material,seat.material,shuttle.material,tree.material]);
 assert.deepEqual(uploads,[]);
});

test('a live Gate 1 dive limits preparation to the opening view and defers unseen scenery',async t=>{
 const renderer={},world=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,200);
 const geometry=new T.BoxGeometry();
 const front=new T.Mesh(geometry,new T.MeshStandardMaterial());
 const back=new T.Mesh(geometry,new T.MeshLambertMaterial());
 front.position.z=-8;back.position.z=8;world.add(front,back);
 const compiled=[],gl={isContextLost:()=>false,ALREADY_SIGNALED:1,
  fenceSync:()=>({}),clientWaitSync:()=>1,deleteSync(){},flush(){}};
 Object.assign(renderer,{getContext:()=>gl,getRenderTarget:()=>null,setRenderTarget(){},
  info:{programs:[]},shadowMap:{enabled:false},compileAsync(){assert.fail('unexpected legacy path');},
  compile(view){for(const object of view.children)compiled.push(object.material);}});
 const prior=globalThis.requestIdleCallback;
 globalThis.requestIdleCallback=fn=>setImmediate(fn);
 t.after(()=>{if(prior)globalThis.requestIdleCallback=prior;else delete globalThis.requestIdleCallback;});
 beginGate(renderer);assert.equal(preparingGate(renderer),false);
 expectGate(renderer);
 await warmCampusIdle(T,renderer,world,camera,false,{idleMs:0});
 assert.deepEqual(compiled,[front.material]);
 compiled.length=0;
 beginGate(renderer);assert.equal(preparingGate(renderer),true);
 const result=await prepareStartupView(T,renderer,world,camera,false,{walking:true});
 assert.equal(result.ready,true);
 assert.deepEqual(compiled,[front.material]);
 endGate(renderer,true);
 compiled.length=0;
 await warmCampusIdle(T,renderer,world,camera,false,{idleMs:0});
 assert.equal(compiled[0],back.material);
 assert.equal(back.visible,true);
 assert.equal(front.parent,world);assert.equal(back.parent,world);
 beginGate(renderer);assert.equal(preparingGate(renderer),false);
});
