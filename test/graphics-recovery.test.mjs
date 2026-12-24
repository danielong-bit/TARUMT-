import { test } from "node:test";
import assert from "node:assert/strict";
import { bindGraphicsRecovery } from "../src/graphics-recovery.mjs";
test("loss always permits restoration, pauses only once and does not reset on duplicate restores", () => {
 const canvas = new EventTarget(), trace = [], graphics = bindGraphicsRecovery(canvas, { pause: () => trace.push("pause"), restored: () => trace.push("resume available") }), event = (name) => canvas.dispatchEvent(new Event("webglcontext" + name, { cancelable: !0 }));
 assert.equal(graphics.lost(), !1), assert.equal(event("restored"), !0), assert.equal(event("lost"), !1), assert.equal(event("lost"), !1), assert.equal(graphics.lost(), !0), assert.deepEqual(trace, ["pause"]), event("restored"), event("restored"), assert.equal(graphics.lost(), !1), assert.deepEqual(trace, ["pause", "resume available"]), event("lost"), event("restored"), assert.deepEqual(trace, ["pause", "resume available", "pause", "resume available"]);
}), test("a canvas lost during loading stays paused until a real restoration event", () => {
 const canvas = new EventTarget(), trace = [], monitor = bindGraphicsRecovery(canvas, { initiallyLost: !0, pause: () => trace.push("pause"), restored: () => trace.push("restored") });
 assert.equal(monitor.lost(), !0), assert.deepEqual(trace, ["pause"]), canvas.dispatchEvent(new Event("webglcontextrestored")), assert.equal(monitor.lost(), !1), assert.deepEqual(trace, ["pause", "restored"]);
});

import * as T from 'three';
import { WebGLShadowMap } from 'three/src/renderers/webgl/WebGLShadowMap.js';
import { discardLostShadowTargets } from '../src/graphics-recovery.mjs';

function shadowFixture(){
 const scene=new T.Scene(),light=new T.DirectionalLight('#fff0d4',2.1),camera=new T.PerspectiveCamera(60,1,.1,100);
 const shadow=light.shadow;light.position.set(-74,54,23);light.castShadow=true;
 shadow.mapSize.set(512,512);shadow.bias=-.00008;shadow.normalBias=.028;shadow.autoUpdate=false;shadow.needsUpdate=true;
 scene.add(light,light.target);scene.updateMatrixWorld(true);
 let target=null;
 const renderer={
  getRenderTarget:()=>target,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,setRenderTarget(value){target=value;},clear(){},
  state:{setBlending(){},setScissorTest(){},viewport(){},buffers:{depth:{getReversed:()=>false,setTest(){}},color:{setClear(){}}}}
 };
 // Three r185's constructor always initializes _previousType to PCF before
 // the renderer restores the saved BasicShadowMap setting.
 const rebuild=()=>{
  const manager=new WebGLShadowMap(renderer,{}, {maxTextureSize:4096});
  manager.enabled=true;manager.type=T.BasicShadowMap;manager.render([light],scene,camera);
  return manager;
 };
 rebuild();const previous=shadow.map,previousDepth=previous.depthTexture;
 let targetDisposals=0,depthDisposals=0;
 previous.addEventListener('dispose',()=>targetDisposals++);
 previousDepth.addEventListener('dispose',()=>depthDisposals++);
 return {light,shadow,previous,previousDepth,rebuild,counts:()=>[targetDisposals,depthDisposals]};
}

test('real Three r185 shadow rebuild would dispose old Basic map after restore without ownership reset',()=>{
 const {shadow,previous,counts,rebuild}=shadowFixture();
 shadow.needsUpdate=true;
 rebuild();
 assert.notEqual(shadow.map,previous);
 assert.deepEqual(counts(),[1,1],'actual Three render path disposes both old target and old depth texture');
});

test('a confirmed context loss detaches stale sun shadow targets before Three restores new resources',()=>{
 const {light,shadow,previous,previousDepth,rebuild,counts}=shadowFixture();
 const matrix=shadow.matrix,matrixValue=matrix.clone(),camera=shadow.camera,projection=camera.projectionMatrix.clone(),pass={dispose(){assert.fail('lost blur target must not be disposed');}};
 const size=shadow.mapSize.clone(),bias=shadow.bias,normalBias=shadow.normalBias,intensity=light.intensity;
 shadow.mapPass=pass;
 const canvas=new EventTarget();
 bindGraphicsRecovery(canvas,{pause:()=>discardLostShadowTargets(shadow),restored:()=>{shadow.needsUpdate=true;}});
 canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
 assert.equal(shadow.map,null);assert.equal(shadow.mapPass,null);assert.equal(shadow.needsUpdate,true);
 assert.deepEqual(counts(),[0,0]);
 canvas.dispatchEvent(new Event('webglcontextrestored'));rebuild();
 assert.notEqual(shadow.map,previous);assert.notEqual(shadow.map.depthTexture,previousDepth);
 assert.ok(shadow.map.depthTexture);
 assert.deepEqual(counts(),[0,0],'no old-generation dispose events can reach restored WebGL');
 assert.equal(shadow.matrix,matrix);assert.deepEqual(shadow.matrix,matrixValue);assert.equal(shadow.camera,camera);assert.deepEqual(camera.projectionMatrix,projection);
 assert.equal(shadow.map.width,size.x);assert.equal(shadow.map.height,size.y);
 assert.deepEqual(shadow.mapSize,size);assert.equal(shadow.bias,bias);assert.equal(shadow.normalBias,normalBias);
 assert.equal(light.intensity,intensity);assert.equal(light.castShadow,true);
 // A duplicated restore event must not drop the new map.
 const fresh=shadow.map;
 canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(shadow.map,fresh);
});
