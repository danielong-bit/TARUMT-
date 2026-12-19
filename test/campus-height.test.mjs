import test from "node:test";
import assert from "node:assert/strict";
import { campusGroundHeight as h, campusSiteHeight as site, campusProfile, worldV7, GATE_DATUM, terrainAvailable } from "../src/campus-height.mjs";
test("terrain datum and principal hills, civic sites and lower approaches remain in that order", () => {
 assert(terrainAvailable), assert(Math.abs(h(GATE_DATUM.x, GATE_DATUM.z)) < 1e-6), assert(site("library") > 3.4 && site("library") < 4.5), assert(site("dtar") > 4.45 && site("dtar") < 5.3), assert(site("arena") > 0.4 && site("arena") < 1.4), assert(site("citc") < -3.8), assert(h(220.7, 62.2) < -6.8), assert(worldV7.far >= 196 && site("teaching-g") < 0);
}), test("DTAR fitted approach and Red Bricks stair top meet both site datums without artificial grade cliffs", () => {
 const y = []; for (let x = 18.65; x <= 31; x += 0.025) y.push(h(x, -24.82)); assert(Math.abs(y[0] - site("arena")) < 0.01), assert(Math.abs(y.at(-1) - site("dtar")) < 0.01);
 for (let i = 1; i < y.length; i++) assert(Math.abs(y[i] - y[i - 1]) < 0.024, "abrupt height seam");
 for (const z of [6.04, 8.3, 9.7, 10.5]) assert(Math.abs(campusProfile(-184.62, z) - site("teaching-g")) < 3e-3);
}), test("Gate 1 and raised Arena plaza don\u2019t overlap into a hidden height wall", () => {
 for (const z of [30.8, 31.5, 32.2, 35]) assert(Math.abs(h(-30.2, z) - h(-29.8, z)) < 0.26);
 for (const x of [-22, -10, 12]) for (let z = 30; z < 42; z += 0.08) assert(Math.abs(h(x, z + 0.08) - h(x, z)) < 0.068);
}), test("pool water and its adjoining public recreation decks share one level", () => {
 assert.equal(site("sports"), site("pool-apron")), assert.equal(site("clubhouse"), site("pool-apron")); for (let z = -108; z < -67; z += 0.4) assert(Math.abs(h(71, z) - site("pool-apron")) < 0.01);
});

test("All five internal bus bays share a level walkway and seat footings below the court bank", () => {
 const level=h(-78.2,79.56);
 for(let z=61;z<=98;z+=.25)for(const x of [-80.12,-78.2,-76.963,-76.47]){
  assert.ok(Math.abs(h(x,z)-level)<.001);
  assert.ok(Math.abs(campusProfile(x,z)-level)<.001);
 }
 assert.ok(h(-73,80)>level+1);
});
