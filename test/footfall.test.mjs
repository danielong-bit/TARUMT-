import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAudio} from '../src/audio.mjs';
import {wetFootfall,footRipples} from '../src/surface-water.mjs';

test('water contacts respect the visible oval, elevation, and dry weather',()=>{
 const areas=[{x:1,y:.12,z:2,w:4,d:2}],p={x:1,y:0,z:2};
 assert(wetFootfall(areas,p,.5));
 assert(!wetFootfall(areas,p,0));
 assert(!wetFootfall(areas,{...p,y:3},.5));
 assert(!wetFootfall(areas,{...p,x:2.7,z:2.8},.5));
});
test('two foot contacts share uniforms and expire without changing material programs',()=>{
 const fx=footRipples(T),m=new T.MeshStandardMaterial(),shader={...T.ShaderLib.standard,uniforms:{}};
 fx.patch(m);m.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/waterXZ=/);
 assert.match(shader.fragmentShader,/contactWave\(stepA\)/);
 const {stepA,stepB}=shader.uniforms;
 fx.touch({x:2,z:5});fx.tick(.32);fx.touch({x:3,z:6});
 assert.deepEqual(stepA.value.toArray(),[2,5,.5]);
 assert.deepEqual(stepB.value.toArray(),[3,6,0]);
 fx.tick(.65);assert.equal(stepA.value.z,1);assert.equal(stepB.value.z,1);
});
test('surface filters are reused and the optional train pans when only view direction changes',async t=>{
 const filters=[],played=[],pans=[];
 const param=()=>({value:0,setTargetAtTime(v){this.value=v;}});
 let ctx;
 globalThis.AudioContext=class{
  constructor(){ctx=this;this.currentTime=0;this.state='running';this.sampleRate=48000;}
  createGain(){return {gain:param(),connect(){}};}
  createBiquadFilter(){const f={frequency:param(),Q:param(),gain:param(),connect(){}};filters.push(f);return f;}
  createStereoPanner(){return {pan:{setTargetAtTime(v){pans.push(v);}},connect(){}};}
  createBufferSource(){return {connect(){},playbackRate:param(),start(){if(!this.loop)played.push(this.playbackRate.value);}};}
  async decodeAudioData(){return {};}
  async close(){}
 };
 const audio=createAudio({steps:'data:audio/wav;base64,AA==',train:'data:audio/wav;base64,AA=='});
 t.after(()=>{audio.dispose();delete globalThis.AudioContext;});
 audio.preferences({atmosphere:true});await audio.start();await new Promise(resolve=>setImmediate(resolve));
 for(const name of ['grass','tile','puddle','asphalt','road','tile']){
  ctx.currentTime+=.4;audio.step(name);
 }
 assert.deepEqual(played,[.87,1.04,1.13,.96,.96,1.04]);
 assert.equal(filters.length,4);
 for(const lateral of [-1,1])audio.position({lateral,roof:0,train:1});
 assert.deepEqual(pans,[-.78,.78]);
 audio.mute(true);ctx.currentTime+=1;audio.step('grass');assert.equal(played.length,6);
});
