import { test } from "node:test";
import assert from "node:assert/strict";
import { bindGraphicsRecovery } from "../src/graphics-recovery.mjs";
test("loss always permits restoration, pauses only once and does not reset on duplicate restores", () => {
 const canvas = new EventTarget(), trace = [], graphics = bindGraphicsRecovery(canvas, { pause: () => trace.push("pause"), restored: () => trace.push("resume available") }), event = (name) => canvas.dispatchEvent(new Event("webglcontext" + name, { cancelable: !0 }));
 assert.equal(graphics.lost(), !1), assert.equal(event("restored"), !0), assert.equal(event("lost"), !1), assert.equal(event("lost"), !1), assert.equal(graphics.lost(), !0), assert.deepEqual(trace, ["pause"]), event("restored"), event("restored"), assert.equal(graphics.lost(), !1), assert.deepEqual(trace, ["pause", "resume available"]), event("lost"), event("restored"), assert.deepEqual(trace, ["pause", "resume available", "pause", "resume available"]);
}), test("a canvas lost during loading stays paused until a real restoration event", () => {
 const canvas = new EventTarget(), trace = [], monitor = bindGraphicsRecovery(canvas, { initiallyLost: !0, pause: () => trace.push("pause"), restored: () => trace.push("restored") });
 assert.equal(monitor.lost(), !0), assert.deepEqual(trace, ["pause"]), canvas.dispatchEvent(new Event("webglcontextrestored")), assert.equal(monitor.lost(), !1), assert.deepEqual(trace, ["pause", "restored"]);
});

test('context loss retires shadow render targets while their old manager still owns them',async()=>{
 const {resetLostShadow}=await import('../src/graphics-recovery.mjs');let disposed=0;
 const shadow={map:{},mapPass:{},needsUpdate:false,dispose(){assert(this.map||this.mapPass);disposed++;}};
 resetLostShadow(shadow);assert.equal(disposed,1);assert.equal(shadow.map,null);assert.equal(shadow.mapPass,null);assert.equal(shadow.needsUpdate,true);
 resetLostShadow(shadow);assert.equal(disposed,1,'no stale or duplicate disposal');
});
