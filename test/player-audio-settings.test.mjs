import test from 'node:test';
import assert from 'node:assert/strict';
import {audioPreferences,loadAudioPreferences,storeAudioPreferences,ambientLevels,DEFAULT_AUDIO_SETTINGS} from '../src/player-audio-settings.mjs';
import {createAudio} from '../src/audio.mjs';
test('default and malformed preferences retain the quiet default; explicit preferences persist safely',()=>{
 const m=new Map(),disk={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 assert.deepEqual(loadAudioPreferences(disk),DEFAULT_AUDIO_SETTINGS);
 assert.deepEqual(audioPreferences({volume:Infinity,atmosphere:'yes',muted:1}),DEFAULT_AUDIO_SETTINGS);
 const own=storeAudioPreferences(disk,{muted:true,volume:.35,atmosphere:true});
 assert.deepEqual(loadAudioPreferences(disk),own);assert.deepEqual(own,{muted:true,volume:.35,atmosphere:true});
 assert.equal(audioPreferences({volume:5}).volume,1);assert.equal(audioPreferences({volume:-5}).volume,0);
 assert.doesNotThrow(()=>storeAudioPreferences({setItem(){throw Error('quota');}},own));
});
test('optional environment sound is off by default, and rain/day/night/shelter mix bounded quietly',()=>{
 const quiet=ambientLevels({roof:0,train:1},1,1);
 assert.deepEqual(quiet,{cars:.105,day:0,night:0,rain:0,train:0});
 const day=ambientLevels({roof:0,train:0},0,0,true),night=ambientLevels({roof:0,train:1},1,0,true);
 assert(day.day>night.day);assert(night.night>day.night);assert(night.train>0);
 const rain=ambientLevels({roof:0},0,1,true),covered=ambientLevels({roof:1},0,1,true);
 assert(rain.rain>covered.rain&&rain.day<day.day);
 for(const v of Object.values(ambientLevels({roof:Infinity,train:-1},NaN,9,true)))assert(Number.isFinite(v)&&v>=0&&v<=.105);
});
test('audio settings can be changed before start and after dispose without activating audio',()=>{
 const a=createAudio();assert.doesNotThrow(()=>{a.preferences({atmosphere:true,volume:.2});a.environment(1,1);a.mute(true);a.dispose();a.preferences({volume:0});});
});
test('quiet default decodes only traffic and steps; optional native beds load once and respect volume/mute',async t=>{
 const oldContext=globalThis.AudioContext,oldFetch=globalThis.fetch;
 const requested=[],gains=[],sources=[];
 let context;
 globalThis.AudioContext=class{
  constructor(){context=this;this.currentTime=0;this.state='suspended';this.destination={};}
  createGain(){const changes=[],node={gain:{value:0,setTargetAtTime(v){changes.push(v);}},changes,connect(){}};gains.push(node);return node;}
  createBufferSource(){const node={loop:false,playbackRate:{value:1},connect(){},start(){this.started=true;}};sources.push(node);return node;}
  async decodeAudioData(){return {duration:17};}
  async resume(){this.state='running';}
  async suspend(){this.state='suspended';}
  async close(){this.state='closed';}
 };
 globalThis.fetch=async name=>{requested.push(name);return {async arrayBuffer(){return new ArrayBuffer(1);}};};
 t.after(()=>{if(oldContext===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=oldContext;globalThis.fetch=oldFetch;});
 const a=createAudio({cars:'cars',steps:'steps',day:'day',night:'night',rain:'rain',train:'train'});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 try{
  assert.equal(await a.start(),true);await flush();
  assert.deepEqual(requested.sort(),['cars','steps']);
  assert.equal(sources.filter(s=>s.loop&&s.started).length,1);
  a.preferences({volume:.35,atmosphere:true});await flush();
  assert.deepEqual(requested.sort(),['cars','day','night','rain','steps','train']);
  assert.equal(sources.filter(s=>s.loop&&s.started).length,5);
  assert.equal(gains[0].changes.at(-1),.35);
  a.environment(1,1);a.position({roof:1,train:1});a.preferences({volume:.35,atmosphere:true});await flush();
  assert.equal(requested.length,6,'Never refetch decoded native clips');
  a.mute(true);assert.equal(gains[0].changes.at(-1),0);
  a.mute(false);await flush();assert.equal(gains[0].changes.at(-1),.35);
  a.preferences({volume:0,atmosphere:false});await flush();assert.equal(gains[0].changes.at(-1),0);
  const n=sources.length;context.currentTime=2;a.step('tile',false,false);
  assert.equal(sources.length,n,'At zero master volume skip inaudible footsteps');
  await new Promise(resolve=>setTimeout(resolve,240));assert.equal(context.state,'suspended');
  a.preferences({volume:.35,atmosphere:true});await flush();
  assert.equal(context.state,'running');assert.equal(gains[0].changes.at(-1),.35);
  assert.equal(requested.length,6,'Restore volume without decoding the recordings again');
 }finally{a.dispose();}
 assert.equal(context.state,'closed');
});
