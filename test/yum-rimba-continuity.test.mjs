import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { legs, gallerySteps, westSteps } from "./yum-rimba-walk.mjs";
import { buildYumYum } from "../src/yum-yum.mjs";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { installRimba } from "../src/campus-packs/rimba.mjs";
import { fitRimbaEastCanopy } from "../src/rimba-east-link.mjs";
import { campusGroundHeight, campusProfile as grade, configureCampusCuts, worldV7 } from "../src/campus-height.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { YUM_RIMBA_VIEW as view } from "../src/yum-rimba-route.mjs";
import { installYumRimbaSide } from "../src/yum-rimba-side.mjs";
import { installYumRimbaCrossing } from "../src/yum-rimba-crossing.mjs";
import { installYumRimbaApproach } from "../src/yum-rimba-approach.mjs";
import { installRimbaRoadsideReference } from "../src/rimba-roadside-reference.mjs";
function model() {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), cuts = [], colliders = [], surfaces = [], api = {
  scene, present, after, lite: !1, highRelief: !0, terrainCut: (q) => cuts.push({ ...q, delta: null, feather: q.feather ?? 0.1 }),
  block: (x, z, w, d, yaw = 0, range = {}) => colliders.push({ x, z, w, d, yaw, ...range }), support: (s) => surfaces.push({ ...s }), sign() { }, box: () => null
 }; buildYumYum(T, api), installTeachingCourts(T, api), installRimba(T, api), fitRimbaEastCanopy(api, {}), configureCampusCuts(cuts);
 for (const s of surfaces) s.y += grade(...s.gradeAnchor ?? [s.x, s.z]);
 for (const b of colliders) for (const attr of ["minY", "maxY"]) Number.isFinite(b[attr]) && (b[attr] += grade(...b.gradeAnchor ?? [b.x, b.z]));
 installYumRimbaApproach(T, api, grade), installYumRimbaCrossing(T, api, grade), installYumRimbaSide(T, api, grade), installRimbaRoadsideReference(T,api,grade); const field = createSupportField({ ground: campusGroundHeight, surfaces });
 return createVerticalMover({ field, colliders, world: worldV7 });
}
test("Gate-side Yum Yum shops \u2192 west descent \u2192 Block C court \u2192 Rimba + optional gallery and return", (t) => {
 const mover = model(), init = legs.shops[0], start = mover.field.at(...init).at(-1).id; let count = 0; for (const [stride, height] of [[0.041, 1.76], [0.078, 1.18], [0.22, 1.76]]) {
  const player2 = { bodyHeight: height }, trip = []; assert(mover.place(player2, { x: init[0], z: init[1], id: start })); const startY = player2.y, order = Object.entries(legs).slice(1);
  for (const reverse of [!1, !0]) for (const [key, line] of reverse ? [...order].reverse() : order) {
   const points = reverse ? [...line].reverse() : line, stepIds = [player2.supportId], startY2 = player2.y; let uphill = 0, downhill = 0; for (const [x, z] of points.slice(1)) {
    const a = player2.x, b = player2.z, n = Math.ceil(Math.hypot(x - a, z - b) / stride); for (let i = 1; i <= n; i++) {
     const px = a + (x - a) * i / n, pz = b + (z - b) * i / n, y = player2.y;
     mover.move(player2, px - player2.x, pz - player2.z), assert(Math.hypot(player2.x - px, player2.z - pz) < 1e-6, key + " blocked " + [px, pz, player2.supportId]), assert(mover.open(player2.x, player2.y, player2.z, height));
     const foot = mover.field.at(px, pz).find((f) => f.id === player2.supportId);
     assert(foot && Math.abs(foot.y - player2.y) < 1e-5, "Unsupported at " + [px, pz]), player2.supportId !== stepIds.at(-1) && stepIds.push(player2.supportId), uphill += Math.max(0, player2.y - y), downhill += Math.max(0, y - player2.y), count++;
    }
   }
   const event = { key, stepIds, uphill, downhill, startY: startY2, endY: player2.y }; if (reverse) {
    const a = trip.find((q) => q.key === key);
    assert.deepEqual(stepIds, [...a.stepIds].reverse(), key + " did not reverse through the same supports"), assert(Math.abs(player2.y - a.startY) < 1e-5, key + " did not return to start height");
   } else trip.push(event);
  }
  const segment = (key) => trip.find((q) => q.key === key);
  assert(Math.hypot(player2.x - init[0], player2.z - init[1], player2.y - startY) < 1e-5), assert.deepEqual(segment("flight").stepIds.filter((id) => /^yum-west-\d\d$/.test(id)), westSteps), assert(segment("flight").stepIds.includes("yum-west-landing")), assert(segment("flight").uphill < 1e-4), assert(segment("shops").stepIds.includes("yum-front-slope")), assert.deepEqual(segment("court").stepIds, ["ground"]), assert(segment("yum").endY > segment("apron").endY), assert(segment("link").stepIds.includes("yum-rimba-ramp")), assert.deepEqual(segment("entry").stepIds, ["yum-rimba-landing", "yum-rimba-step-1", "yum-rimba-step-2", "ground"]), assert(segment("entry").uphill < 1e-4), assert.deepEqual(segment("east").stepIds, ["ground", ...gallerySteps("east"), "rimba-gallery"]), assert.deepEqual(segment("west").stepIds, ["rimba-gallery", ...gallerySteps("west").reverse(), "ground"]);
 }
 t.diagnostic(count + " movement samples, including each outward and return leg"); const player = {}; assert(mover.place(player, { x: init[0], z: init[1], id: start }));
 const travel = createGuideTravel({ mover, player, readView: () => ({ yaw: 0, pitch: 0, crouched: !1 }), nodes: guideArrivals({ yumRimba: view }) });
 assert(travel.ready("yum-rimba")), assert(travel.jump("yum-rimba")), assert.equal(player.supportId, view.supportId), assert(travel.back()), assert.equal(player.supportId, start);
});
