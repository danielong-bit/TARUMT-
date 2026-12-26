import test from 'node:test';
import assert from 'node:assert/strict';
import {storyVisit} from '../src/campus-story.mjs';
import {createAudio} from '../src/audio.mjs';
test('First Lunch card selects the right guide visit without mutating progress',()=>{
 for(const [phase,key] of Object.entries({library:'library',pending:'yum-yum',lunch:'yum-yum',complete:null})){
  assert.equal(storyVisit(Object.freeze({phase,enabled:true})),key);
  assert.equal(storyVisit({phase,enabled:false}),null);
 }
});
test('shuttle door cue respects opt-in, zero volume, mute and disposal',async t=>{
 const before=globalThis.AudioContext;
 t.after(()=>{if(before)globalThis.AudioContext=before;else delete globalThis.AudioContext;});
 const calls=[];
 globalThis.AudioContext=class{
  state='running';currentTime=0;
  createGain(){return {gain:{setTargetAtTime(){}},connect(){}};}
  createBufferSource(){return {playbackRate:{},start(...args){calls.push(args);},connect(){}};}
  async decodeAudioData(){return {};}
  async close(){}
 };
 const sound=createAudio({map:'data:audio/mpeg;base64,AA=='});
 await sound.start();assert.equal(sound.arrivalCue(),false);
 sound.preferences({atmosphere:true,volume:.5});await new Promise(resolve=>setImmediate(resolve));
 assert.equal(sound.arrivalCue(),true);assert.equal(sound.arrivalCue(),false);sound.mute(true);assert.equal(sound.arrivalCue(),false);
 sound.preferences({atmosphere:true,volume:0});sound.mute(false);assert.equal(sound.arrivalCue(),false);
 sound.dispose();assert.equal(sound.arrivalCue(),false);assert.equal(calls.length,1);
});
