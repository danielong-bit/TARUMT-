import test from "node:test";
import assert from "node:assert/strict";
import { gateInsideSpawn, gateInsideYaw, isAtGateApproach } from "../src/gate-entry-guide.mjs";
import { gateAngle, gateCenter, gatePoint, gateEntranceSpawn } from "../src/gate-alignment.mjs";
test("Gate 1 explicitly distinguishes the existing approach from the inside quick start", () => {
 const at = (u, v) => gatePoint(gateCenter[0] + u, gateCenter[1] + v);
 assert(isAtGateApproach(...gateEntranceSpawn)), assert(isAtGateApproach(...at(4.49, 5))), assert(!isAtGateApproach(...gateInsideSpawn)), assert(!isAtGateApproach(...at(-4.46, 29))), assert(!isAtGateApproach(...at(12.7, 4))), assert.deepEqual(gateInsideSpawn, at(-4.46, -7.38)), assert.equal(gateInsideYaw, gateAngle);
});
