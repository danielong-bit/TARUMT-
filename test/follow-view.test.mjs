import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {boomLimit,followView,viewChoice,viewKey} from '../src/follow-view.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
const field=createSupportField(),free={walkOpen:()=>true};
const player={x:0,y:0,z:0,supportId:'ground'};
test('first person by default, remembers the last choice, tolerates unavailable storage',()=>{
 const values=new Map(),store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 assert.equal(viewChoice(store).third,false);
 viewChoice(store).toggle();assert.equal(values.get(viewKey),'third');
 assert(viewChoice(store).third);
 viewChoice(store).toggle();assert(!viewChoice(store).third);
 assert(viewChoice({getItem(){throw Error()},setItem(){throw Error()}}).toggle());
});
test('boom stops before thin walls, oblique walls, raised floors and a moving coach',()=>{
 const pivot=new T.Vector3(0,1.34,0);
 for(const yaw of [0,.8]){
  const mover=createVerticalMover({field,colliders:[{x:0,z:1.8,w:5,d:.01,yaw}]});
  const d=boomLimit(mover,free,pivot,0,0,1,3.3);
  assert(d>1&&d<1.5);
 }
 const mover=createVerticalMover({field});
 assert.equal(boomLimit(mover,free,pivot,0,0,1,3.3),3.3);
 assert(boomLimit(mover,{walkOpen:(x,y,z)=>z<1.8},pivot,0,0,1,3.3)<1.8);
 assert(boomLimit(mover,free,pivot,0,-.8,.6,3.3)<1.5);
 const upstairs=createSupportField({surfaces:[{x:0,z:1.6,y:1.5,w:5,d:1,id:'deck'}]});
 assert(boomLimit(createVerticalMover({field:upstairs}),free,pivot,0,0,1,3.3)<1.3);
});
test('one shared student, distance driven animation and automatic recovery after obstructions and special modes',async()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.065,1250),wrapper=new T.Group();
 let barrier=Infinity,loads=0,played=0,cleared=0;
 const clip=new T.AnimationClip('walk',1,[]);
 const view=followView(T,{scene,mover:createVerticalMover({field}),bus:{walkOpen:(x,y,z)=>z<barrier},
  loadStudent:async()=>{loads++;return {walk:clip,stride:1.5,originalHeight:1.69,instantiate:()=>({
   wrapper,pivot:wrapper,mixer:{update:t=>played+=t},clear:()=>cleared++
  })};},refresh(){},storage:null});
 const frame=(on=true,d=0)=>{
  camera.position.set(0,1.68,0);
  view.update(camera,player,0,0,0,0,-d,.04,on);
 };
 frame();assert.equal(loads,0);assert(!view.active);
 view.toggle();await Promise.resolve();frame();assert(view.active);
 assert.equal(scene.children.length,2);assert.equal(wrapper.visible,true);
 const far=camera.position.z;assert(far>3);
 frame(true,.15);assert(Math.abs(played-.1)<1e-6);
 barrier=3;frame();const short=camera.position.z;assert(short<3&&short>2);
 barrier=Infinity;frame();assert(camera.position.z>short&&camera.position.z<far);
 barrier=.65;frame();assert(!view.active&&view.selected&&!wrapper.visible);
 assert.deepEqual(camera.position.toArray(),[0,1.68,0]);
 barrier=Infinity;frame();assert(!view.active);frame();frame();frame();assert(view.active);
 frame(false);assert(!view.active&&view.selected&&!wrapper.visible);
 frame();assert(view.active);view.toggle();frame();assert(!view.selected&&!view.active);
 assert.deepEqual(player,{x:0,y:0,z:0,supportId:'ground'});
 assert.equal(loads,1);view.dispose();assert.equal(cleared,1);assert.equal(scene.children.length,0);
});
test('player outfit leaves the shared student material unchanged',async()=>{
 const {makeLunchWardrobe}=await import('../src/life-student-model.mjs');
 const original=new T.MeshStandardMaterial();original.name='dress';
 const body=new T.Mesh(new T.BoxGeometry(),original),wardrobe=makeLunchWardrobe();
 wardrobe.dress(body,{player:true});
 assert.notEqual(body.material,original);
 assert.notEqual(body.material.color.getHex(),original.color.getHex());
 assert.equal(original.color.getHex(),0xffffff);
 wardrobe.dress(body,null);assert.equal(body.material,original);
 wardrobe.dispose();original.dispose();body.geometry.dispose();
});
test('stationary view reuses fixed clearance and still detects a bus that just arrived',()=>{
 let count=0,blocked=false;
 const mover={open(){count++;return true;},field},bus={walkOpen:(x,y,z)=>!blocked||z<1.1};
 const cache={},eye=new T.Vector3(0,1.6,0),limit=()=>boomLimit(mover,bus,eye,0,0,1,3,cache);
 assert.equal(limit(),3);const initial=count;
 blocked=true;assert(limit()<1.1);assert.equal(count,initial);
 blocked=false;assert.equal(limit(),3);eye.x++;limit();assert(count>initial);
});
test('head stays below the line of sight and shoes use the real stair height, even while the camera eases',async()=>{
 const scene=new T.Scene(),wrapper=new T.Group();
 const view=followView(T,{scene,mover:createVerticalMover({field}),bus:free,storage:null,refresh(){},
  loadStudent:async()=>({walk:new T.AnimationClip('walk',1,[]),stride:1.5,originalHeight:1.69,
   instantiate:()=>({wrapper,pivot:wrapper,mixer:{update(){}},clear(){}})})});
 view.toggle();await Promise.resolve();
 for(const fov of [60,67,81,86]){
  const cam=new T.PerspectiveCamera(fov,1,.065,1250);
  view.update(cam,{...player,y:.12},.03,0,0,0,0,.04,true);
  cam.updateMatrixWorld();assert(view.active);
  assert(Math.abs(wrapper.position.y-.142)<1e-6);
  const head=new T.Vector3(0,wrapper.position.y+1.69,0).project(cam);
  assert(head.y<.03);assert(new T.Vector3(0,wrapper.position.y,0).project(cam).y>-.99);
 }
 view.dispose();
});

test('V8 compresses the orbit in corridors and tries a shallow boom under landings',async()=>{
 const wrapper=new T.Group(),camera=new T.PerspectiveCamera(60,1,.065,1250);
 let ceiling=true;
 const mover={field,open:(x,y,z,h)=>ceiling?y+h<2.07:z<1.83};
 const view=followView(T,{scene:new T.Scene(),mover,bus:free,storage:null,refresh(){},
  loadStudent:async()=>({walk:new T.AnimationClip('walk',1,[]),stride:1.5,originalHeight:1.69,
   instantiate:()=>({wrapper,pivot:wrapper,mixer:{update(){}},clear(){}})})});
 view.toggle();await Promise.resolve();
 const frame=()=>view.update(camera,{...player,x:ceiling?0:.1},0,0,0,0,0,.04,true);
 frame();assert(view.active);assert(camera.position.y+.17<2.07);assert(camera.position.z>3);
 ceiling=false;frame();assert(view.active);assert(camera.position.z<1.83);
 view.dispose();
});
