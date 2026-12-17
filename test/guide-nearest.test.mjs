import test from "node:test";
import assert from "node:assert/strict";
import { nearestGuideStop, closeToGuidePin } from "../src/campus-guide.mjs";
test("Walking to the Red Bricks garden staircase still identifies Red Bricks on reopening Map", () => {
 const red = { label: "Red Bricks", p: [-184.62, -6.46], visits: [{ x: -184.62, z: 18.7 }] }, cpus = { label: "Block H", p: [-157.08, 33.32], visits: [{ x: -166.02, z: 31.39 }] };
 for (const [dx, dz] of [[0, 0], [1, 0], [0, -0.8], [-0.7, 1.1]])
  assert.equal(nearestGuideStop([cpus, red], -184.62 + dx, 18.7 + dz)?.s.label, "Red Bricks");
 assert.equal(nearestGuideStop([cpus, red], -166.02, 31.39)?.s.label, "Block H"), assert.equal(nearestGuideStop([cpus, red], 270, 32), null);
}), test("guide identifies the exact nested visit separately from its map grouping", () => {
 const found = nearestGuideStop([{ label: "SE004", p: [336, 5], visits: [{ label: "SE108 \xB7 Studio", x: 331.77, z: -37.26 }] }, { label: "Casuarina Caf\xE9", p: [286, 1], visits: [] }], 331.8, -37.3);
 assert.equal(found.s.label, "SE004"), assert.equal(found.visit.label, "SE108 \xB7 Studio"), assert(found.visitDistance < 0.1);
}), test("guide outline is only needed near pins in the same map region", () => {
 const points = [{ p: [130, 2] }]; assert(closeToGuidePin(points, 124, 3)), assert(!closeToGuidePin(points, 135, 3)), assert(!closeToGuidePin(points, 100, 3));
}), test("nearest uses same-level doors even when a different floor shares XZ", () => {
 const stop = { label: "Gallery", p: [17, 0], visits: [{ key: "gallery", x: 0, z: 0, guideY: 5, supportId: "gallery" }, { key: "lobby", x: 0, z: 0, guideY: 1, supportId: "lobby" }] }, at = (level, id) => nearestGuideStop([stop], 0, 0, "west", level, id)?.visit?.key;
 assert.equal(at(1, "lobby"), "lobby"), assert.equal(at(5, "gallery"), "gallery"), assert.equal(at(1.12, "step"), "lobby", "adjacent surface at one doorstep"), assert.equal(at(3, "landing"), void 0, "not a room on either floor");
}), test("a room upstairs does not mask an alternate nearby arrival at walking height", () => {
 const upper = { label: "Gallery", p: [-9, 0], visits: [{ x: 0, z: 0, guideY: 4, supportId: "upper" }] }, cafe = { label: "Caf\xE9", p: [6, 0], visits: [{ x: 1.2, z: 0, guideY: 0, supportId: "patio" }] }, at = (level, id) => nearestGuideStop([upper, cafe], 0, 0, "west", level, id);
 assert.equal(at(0, "patio").s.label, "Caf\xE9"), assert.equal(at(4, "upper").s.label, "Gallery"), assert.equal(at(0, "patio").visitDistance, 1.2), assert.equal(nearestGuideStop([upper, cafe], 0, 0).s.label, "Gallery", "legacy flat map reader");
}), test("below a rooftop keep the correct building without revealing its upstairs stop", () => {
 const arena = { label: "Bayu Walk", p: [0, 0], visits: [{ x: -17.45, z: 5.2, guideY: 21.32, supportId: "arena.sky-field" }] }, here = nearestGuideStop([{ label: "Other site", p: [-24, 6], visits: [] }, arena], -17.45, 5.2, "west", 0.79, "ground");
 assert.equal(here.s, arena), assert.equal(here.visit, null), assert.equal(here.visitDistance, 1 / 0);
});
