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
