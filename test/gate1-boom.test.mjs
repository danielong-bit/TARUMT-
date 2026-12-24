import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { BOOM_PIVOT, buildGateBoom, gateBoomAngle, wantsGateBoomOpen } from "../src/gate1-boom.mjs";
import { gateCenter, gatePoint, gateEntranceSpawn, gateAngle } from "../src/gate-alignment.mjs";
const world = (u, v) => gatePoint(gateCenter[0] + u, gateCenter[1] + v); test("Arena-side lever is a sharp geometric assembly; only its single hinge moves", () => {
 const model = buildGateBoom(T), arm = model.getObjectByName(BOOM_PIVOT);
 assert(arm?.isGroup && arm.children.length === 7), assert.deepEqual(model.children.filter((o) => !o.isGroup).length, 3), assert(arm.children.every((child) => child.isMesh && child.geometry.type === "BoxGeometry"));
}), test("only the Arena approach trips the proximity cue, including from either side of the arm", () => {
 assert.equal(wantsGateBoomOpen(...gateEntranceSpawn), !1); for (const z of [-8, -6, -2, 0, 2, 4, 8]) assert.equal(wantsGateBoomOpen(...world(-4.46, z)), !1);
 assert.equal(wantsGateBoomOpen(...world(4.49, 1.4)), !0), assert.equal(wantsGateBoomOpen(...world(4.49, -5)), !0), assert.equal(wantsGateBoomOpen(...world(4.49, 2.7)), !1), assert.equal(wantsGateBoomOpen(...world(4.49, 2.7), !0), !0), assert(Number.isFinite(gateAngle));
}), test("arm rises then eases back without an angle overshoot at normal PC frame times", () => {
 let angle = 0; for (let i = 0; i < 38; i++) { const next = gateBoomAngle(angle, !0, 0.016666666666666666); assert(next >= angle && next <= 1.33), angle = next; }
 assert.equal(angle, 1.33); for (let i = 0; i < 62; i++) { const next = gateBoomAngle(angle, !1, 0.016666666666666666); assert(next <= angle && next >= 0), angle = next; }
 assert.equal(angle, 0), assert.equal(gateBoomAngle(0, !0, 1 / 60, !0), 1.33);
});

test("the left arm opens independently for the Yum Yum approach",()=>{
 assert(wantsGateBoomOpen(...world(-4.5,-2),false,-1));
 assert(!wantsGateBoomOpen(...world(4.5,-2),false,-1));
});

test('QA reports both arms independently and retains the original Arena-side fields',async()=>{
 const {gateBoomSnapshot}=await import('../src/gate1-boom.mjs');
 const arms=[{side:-1,open:true,hinge:{rotation:{z:.9}}},{side:1,open:false,hinge:{rotation:{z:.12}}}];
 assert.deepEqual(gateBoomSnapshot(arms),{gateBoomAngle:.12,gateBoomOpen:false,gateArms:[{side:-1,angle:.9,open:true},{side:1,angle:.12,open:false}]});
 assert.deepEqual(gateBoomSnapshot([]),{gateBoomAngle:null,gateBoomOpen:false,gateArms:[]});
});
