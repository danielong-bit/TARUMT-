import {createEraMaterials} from '../src/era-materials.mjs';
import assert from "node:assert/strict";
import test from "node:test";
import { MENU_FRAME_MS, menuInterval, wantsFrame, viewMotionActive } from "../src/frame-policy.mjs";
test("Playback redraws every available frame, menus yield, hidden tabs draw none", () => {
 assert.equal(MENU_FRAME_MS, 125), assert(wantsFrame({ hidden: !1, paused: !1, elapsed: 4 })), assert(!wantsFrame({ hidden: !1, paused: !0, elapsed: 124 })), assert(wantsFrame({ hidden: !1, paused: !0, elapsed: 125 })), assert(wantsFrame({ hidden: !1, paused: !0, elapsed: 1, forced: !0 })), assert(!wantsFrame({ hidden: !0, paused: !1, elapsed: 4e3, forced: !0 }));
});
test("Slow menu frames back off cleanly while explicit forced frames still fire", () => {
 assert.equal(menuInterval(0), 125);
 assert.equal(menuInterval(45), 125);
 assert.equal(menuInterval(200), 500);
 assert.equal(menuInterval(1200), 2000);
 assert(!wantsFrame({ hidden: !1, paused: !0, elapsed: 400, renderMs: 200 }));
 assert(wantsFrame({ hidden: !1, paused: !0, elapsed: 500, renderMs: 200 }));
 assert(wantsFrame({ hidden: !1, paused: !0, elapsed: 0, forced: !0, renderMs: 200 }));
 assert(wantsFrame({ hidden: !1, paused: !1, elapsed: 16, renderMs: 200 }));
});

test('pointer-locked looking and pose settling reserve renderer work even without a drag object',()=>{
 assert.equal(viewMotionActive(1000,900,0,0,0,0),true);
 assert.equal(viewMotionActive(1300,900,.5,.499,0,0),true);
 assert.equal(viewMotionActive(1300,900,.5,.5,.1,.098),true);
 assert.equal(viewMotionActive(1300,900,.5,.4999,.1,.0999),false);
 assert.equal(viewMotionActive(1000,-Infinity,0,0,0,0),false);
});

test('paused era changes use each available frame through reversals, then return to idle',()=>{
 const apply=createEraMaterials([],[]);
 const paused={hidden:false,paused:true,elapsed:1,renderMs:75};
 for(const blend of [0,.07,.3,.8,.6,.25,.02,0,.15,.9,.9999,1]){
  apply(blend);
  assert.equal(wantsFrame(paused),blend>0&&blend<1);
  assert.equal(wantsFrame({...paused,hidden:true}),false);
 }
 assert.equal(wantsFrame({...paused,forced:true}),true);
});
