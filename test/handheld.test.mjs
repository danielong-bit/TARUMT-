import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from 'three';
import {createSandbox} from '../src/sandbox/state.mjs';
import {installGallery} from '../src/sandbox/gallery.mjs';

test('walking input has one mode and scripted movements take priority',()=>{
 const state=createSandbox(),s=state.scene;
 assert.equal(state.mode,'WORLD');
 s.phone=true;assert.equal(state.mode,'PHONE_OPEN');
 s.phoneCamera=true;assert.equal(state.mode,'PHONE_CAMERA');
 s.phase='DRAG_OUT';assert.equal(state.mode,'CUTSCENE');
 s.phase='PATROL';s.activity='transition';assert.equal(state.mode,'CUTSCENE');
 s.phone=false;s.activity=null;assert.equal(state.mode,'WORLD');
});

test('selfies use the current outfit and restore the walking camera even on a failed frame',()=>{
 const state=createSandbox(),scene=new Scene(),cam=new PerspectiveCamera();
 cam.rotation.set(-.4,.9,0,'YXZ');cam.position.set(10,1.6,-1);
 const gallery=installGallery(state,scene,cam,{});
 const pos=cam.position.clone(),rot=cam.quaternion.clone();
 state.scene.phone=true;gallery.mount({});
 assert.equal(gallery.orbit(5,5),false);
 gallery.click({dataset:{flip:''},setAttribute(){}});
 assert.equal(gallery.orbit(3000,-2000),true);
 for(const outfit of ['violator','compliant']){
  state.player.outfit=outfit;
  assert.throws(()=>gallery.frame(.016,()=>{
   assert.ok(scene.getObjectByName('Selfie · '+outfit).visible);
   assert.ok(!cam.position.equals(pos));
   throw Error('failed frame');
  }),/failed frame/);
  assert.ok(cam.position.equals(pos)&&cam.quaternion.equals(rot));
  assert.ok(!scene.getObjectByName('Selfie · '+outfit).visible);
 }
 state.scene.phase='DRAG_OUT';
 gallery.frame(.016,()=>assert.ok(cam.position.equals(pos)));
 gallery.mount(null);assert.equal(gallery.orbit(2,2),false);
 gallery.dispose();
 assert.equal(scene.children.length,0);
 assert.equal(state.scene.phoneCamera,false);
});
