import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {monsoonWeather} from '../src/monsoon-weather.mjs';
import {installTourRain} from '../src/tour-weather.mjs';
import {createAudio} from '../src/audio.mjs';

test('monsoon has one gradual glow before each delayed rumble and cancels on clearing',()=>{
 for(const fps of [10,60]){
  const step=monsoonWeather(),events=[];
  let peak=0,first=0;
  for(let i=1;i<=fps*34;i++){
   const s=step(1/fps,1);
   if(s.light>0&&!first)first=i/fps;
   peak=Math.max(peak,s.light);
   if(s.thunder)events.push(i/fps);
  }
  assert.ok(peak>.15&&peak<=.16);
  assert.equal(events.length,2);
  assert.ok(events[0]-first>1.9&&events[0]-first<2.4);
  assert.ok(events[1]>27&&events[1]<28.2);
  for(let i=0;i<400;i++)assert.deepEqual(step(.1,0),{light:0,wind:0,thunder:false});
 }
 const reduced=monsoonWeather();
 for(let i=0;i<300;i++){
  const s=reduced(.1,1,true);
  assert.equal(s.wind,0);assert.equal(s.light,0);
 }
 const clock=monsoonWeather();
 for(let i=0;i<55;i++)clock(.1,1);
 clock(.1,0);
 for(let i=0;i<40;i++)assert.equal(clock(.1,1).thunder,false);
});
test('shelter attenuates rain, gusts tilt existing streaks without new geometry',()=>{
 const scene=new T.Scene(),rain=installTourRain(T,scene,true),mesh=scene.children[0],p={x:0,y:0,z:0};
 rain(1,1,p,true);const attr=mesh.geometry.attributes.position,x=attr.getX(0);
 rain(1,1,p,true,.05,1);
 assert.ok(mesh.material.opacity<.03);assert.notEqual(x,attr.getX(0));
 assert.equal(mesh.geometry.attributes.position,attr);
 rain(1,1,p,false);assert.equal(mesh.visible,false);
});
test('rumble is optional and shares the rain bus',async t=>{
 let starts=0;
 const param=()=>({setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 globalThis.AudioContext=class{
  state='running';currentTime=0;
  createGain(){return {gain:param(),connect(){}};}
  createBiquadFilter(){return {frequency:{},Q:{},connect(){}};}
  createBufferSource(){return {connect(){},playbackRate:{},start(){if(!this.loop)starts++},stop(){}};}
  async decodeAudioData(){return {};}
  async close(){}
 };
 const s=createAudio({rain:'data:audio/mpeg;base64,AA=='});
 t.after(()=>{s.dispose();delete globalThis.AudioContext});
 await s.start();s.environment(0,1);assert.equal(s.thunder(),false);
 s.preferences({atmosphere:true});await new Promise(resolve=>setImmediate(resolve));
 assert(s.thunder());s.mute(true);assert(!s.thunder());s.mute(false);
 s.environment(0,0);assert(!s.thunder());assert.equal(starts,1);
});
