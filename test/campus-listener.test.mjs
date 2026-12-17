import test from "node:test";
import assert from "node:assert/strict";
import { campusPositionSound } from "../src/campus-listener.mjs";
test("the elevated train sound follows the visible train on the Gate 3 side and fades after the shift", () => {
 const p = campusPositionSound(-286.1, -115.3, -2.402, 0, -298.4, -107.1), a = campusPositionSound(-286.1, -115.3, -2.402, 1, -298.4, -107.1), reverse = campusPositionSound(-286.1, -115.3, -2.402 + Math.PI, 0, -298.4, -107.1);
 assert.ok(p.train > 0.85), assert.equal(a.train, 0), assert.ok(p.lateral * reverse.lateral < 0), assert.equal(p.surface, "roofed-concrete"), assert.ok(p.roof > 0.96);
}), test("Bayu gets a sheltered tile response and distant Gate 1 does not play the LRT sound", () => {
 const b = campusPositionSound(1.1, 18.85, 0, 0, -280, -88), g = campusPositionSound(-22, 70, 0, 0, -280, -88);
 assert.equal(b.surface, "bayu-tile"), assert.ok(b.bayu > 0.9), assert.equal(b.train, 0), assert.equal(g.surface, "asphalt"), assert.equal(g.roof, 0), assert.equal(g.train, 0);
});
