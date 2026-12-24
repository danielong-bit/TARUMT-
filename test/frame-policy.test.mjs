import assert from "node:assert/strict";
import test from "node:test";
import { MENU_FRAME_MS, menuInterval, wantsFrame } from "../src/frame-policy.mjs";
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

test('slow software GPU backs off only idle walking, not an active automatic route',async()=>{
 const {softwareWalkShouldWait}=await import('../src/frame-policy.mjs');
 const idle={software:true,paused:false,forced:false,manual:false,automatic:false,talking:false,airborne:false,moving:false,transition:false,gpuMs:900,gpuEnd:1000,now:1500};
 assert.equal(softwareWalkShouldWait(idle),true);
 assert.equal(softwareWalkShouldWait({...idle,automatic:true}),false);
 assert.equal(softwareWalkShouldWait({...idle,automatic:true,talking:true}),true);
 for(const key of ['manual','airborne','moving','transition','forced'])assert.equal(softwareWalkShouldWait({...idle,[key]:true}),false,key);
 assert.equal(softwareWalkShouldWait({...idle,software:false}),false);
 assert.equal(softwareWalkShouldWait({...idle,paused:true}),false);
 assert.equal(softwareWalkShouldWait({...idle,now:2400}),false);
});
