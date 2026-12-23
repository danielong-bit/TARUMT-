import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudio} from '../src/audio.mjs';
test('opening the map before audio start, with audio muted, or after disposal is quiet',()=>{
 const audio=createAudio();assert.equal(audio.mapCue(),false);audio.mute(true);assert.equal(audio.mapCue(),false);audio.dispose();assert.equal(audio.mapCue(),false);
});
