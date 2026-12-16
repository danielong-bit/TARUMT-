import assert from 'node:assert/strict';
import test from 'node:test';
import {MENU_FRAME_MS,wantsFrame} from '../src/frame-policy.mjs';
test('Playback redraws every available frame, menus yield, hidden tabs draw none',()=>{
 assert.equal(MENU_FRAME_MS,125);
 assert(wantsFrame({hidden:false,paused:false,elapsed:4}));
 assert(!wantsFrame({hidden:false,paused:true,elapsed:124}));
 assert(wantsFrame({hidden:false,paused:true,elapsed:125}));
 assert(wantsFrame({hidden:false,paused:true,elapsed:1,forced:true}));
 assert(!wantsFrame({hidden:true,paused:false,elapsed:4000,forced:true}));
});
