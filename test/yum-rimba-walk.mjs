import { gateEntranceSpawn } from "../src/gate-alignment.mjs";
import { gateLocal } from "../src/campus-packs/campus-road-plan.mjs";
import { forecourt, mainCross, cCross } from "../src/block-l/placement.mjs";
import { pocketRoutes } from "../src/block-l/front-pocket.mjs";
import { YUM_RIMBA_VIEW, YUM_TO_C_PATH } from "../src/yum-rimba-route.mjs";
import { YUM_RIMBA_SIDE_PATH } from "../src/yum-rimba-side.mjs";
import { RIMBA_ARRIVAL, RIMBA_BANK } from "../src/campus-packs/rimba.mjs";
import assert from "node:assert/strict";
const side = YUM_RIMBA_SIDE_PATH, toC = YUM_TO_C_PATH;
assert.deepEqual(forecourt.at(-1), YUM_RIMBA_VIEW.p), assert.deepEqual(toC[0], YUM_RIMBA_VIEW.p), assert.deepEqual(toC.at(-1), side[0]), assert.deepEqual(side.at(-1), [RIMBA_ARRIVAL.x, RIMBA_ARRIVAL.z]);
const crossing = toC.findIndex(([x, z]) => x === cCross[0] && z === cCross[1]), bend = toC.findIndex(([x, z]) => x === -66.97 && z === 8.11), turn = toC.findIndex(([x, z]) => x === -74.5 && z === -0.34);
assert(bend > 0 && crossing > bend && turn > crossing && turn < toC.length - 1);
const [west, east] = RIMBA_BANK.breaks, gate = [gateEntranceSpawn, gateLocal(-5.19, -13.2), gateLocal(0, -13.2), gateLocal(0, -23.5), [-36.48, 25.9], [-36.2, 19.4], mainCross, [-38.95, 7.33], pocketRoutes["roadside-ramp"][0]], shops = [...pocketRoutes["roadside-ramp"], ...pocketRoutes["coffee-store-to-yum"].slice(1), forecourt[5]], legs = {
 gate, shops, yum: forecourt.slice(5), flight: toC.slice(0, bend + 1), tile: toC.slice(bend, crossing), cross: toC.slice(crossing - 1, turn + 1), court: toC.slice(turn), turn: side.slice(0, 2),
 link: side.slice(1, -2), entry: side.slice(-3, -1), apron: side.slice(-2), east: [side.at(-1), [east, 11.9], [east, 9], [east, 4.2]], gallery: [[east, 4.2], [west, 4.2]],
 west: [[west, 4.2], [west, 9], [west, 11.9], side.at(-1)]
}; let end; for (const [label, points] of Object.entries(legs))
 assert(points.length >= 2, "Empty segment: " + label), end && assert.deepEqual(points[0], end, "Disjoint segment: " + label), end = points.at(-1);
const gallerySteps = (dir) => Array.from({ length: RIMBA_BANK.rows * 2 }, (_, i) => "rimba-" + dir + "-" + (i + 1)), westSteps = Array.from({ length: 12 }, (_, i) => "yum-west-" + String(12 - i).padStart(2, "0"));
export { gallerySteps, legs, westSteps };
