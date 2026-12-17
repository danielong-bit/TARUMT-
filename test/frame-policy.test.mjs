import assert from "node:assert/strict";
import test from "node:test";
import { MENU_FRAME_MS, wantsFrame } from "../src/frame-policy.mjs";
test("Playback redraws every available frame, menus yield, hidden tabs draw none", () => {
 assert.equal(MENU_FRAME_MS, 125), assert(wantsFrame({ hidden: !1, paused: !1, elapsed: 4 })), assert(!wantsFrame({ hidden: !1, paused: !0, elapsed: 124 })), assert(wantsFrame({ hidden: !1, paused: !0, elapsed: 125 })), assert(wantsFrame({ hidden: !1, paused: !0, elapsed: 1, forced: !0 })), assert(!wantsFrame({ hidden: !0, paused: !1, elapsed: 4e3, forced: !0 }));
});
