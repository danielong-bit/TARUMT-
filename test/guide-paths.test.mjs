import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { guidePath, guideStrokes } from "../src/guide-paths.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { campusGroundHeight as ground, campusProfile as grade, worldV7, configureCampusCuts } from "../src/campus-height.mjs";
import { buildYumYum } from "../src/yum-yum.mjs";
import { installRimba } from "../src/campus-packs/rimba.mjs";
import { installYumRimbaSide, YUM_RIMBA_SIDE_PATH } from "../src/yum-rimba-side.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
test("G keeps both branches and replaces only the two obsolete strokes", () => {
 const main = readFileSync(new URL("../src/main.mjs", import.meta.url), "utf8"), menu = main.slice(main.indexOf("const guide=mountGuide("), main.indexOf("let reliefAdded="));
 assert.match(menu, /\['walk',YUM_RIMBA_SIDE_PATH\]/), assert.match(menu, /guideStrokes\(line,terrainAvailable\)/), assert.doesNotMatch(menu, /line\.kind,line\.p\]/);
 for (const recurve of [!0, !1]) {
  const { lines } = createRoadIndex({ recurve }), orig = structuredClone(lines.map((l) => l.p)), changed = []; for (const line of lines) {
   assert.equal(guidePath(line, !1), line.p); const path = guidePath(line, !0); const points = guideStrokes(line,true).flatMap((s,i)=>s[1].slice(i?1:0));
   assert.deepEqual(points,path);
   path !== line.p && changed.push(line.id), assert.deepEqual([path[0], path.at(-1)], [line.p[0], line.p.at(-1)]);
  }
  assert.deepEqual(changed.sort(), ["rimba-north", "yum-lane"]), assert.deepEqual(lines.map((l) => l.p), orig);
 }
});
function movement(lite) {
 const colliders = [], surfaces = [], cuts = [], a = {
  scene: new T.Group(), present: new T.Group(), after: new T.Group(), lite, highRelief: !0, block: (x, z, w, d, yaw = 0, range = {}) => colliders.push({ x, z, w, d, yaw, ...range }),
  terrainCut: (q) => cuts.push({ ...q, delta: null, feather: 0.1 }), support: (s) => surfaces.push({ ...s, y: s.y + grade(...s.gradeAnchor ?? [s.x, s.z]) })
 }; buildYumYum(T, a), installRimba(T, a), configureCampusCuts(cuts);
 for (const b of colliders) for (const key of ["minY", "maxY"]) b[key] != null && (b[key] += grade(...b.gradeAnchor ?? [b.x, b.z]));
 return installYumRimbaSide(T, { ...a, support: (s) => surfaces.push(s) }, grade), createVerticalMover({ field: createSupportField({ ground, surfaces }), colliders, world: worldV7 });
}
function travel(mover, pts, id, height) {
 const p = { bodyHeight: height }, [x, z] = pts[0]; assert(mover.place(p, { x, z, id })); const seen = /* @__PURE__ */ new Set([p.supportId]), start = p.y;
 for (const [u, v] of pts.slice(1).concat(pts.slice(0, -1).reverse())) {
  const ax = p.x, az = p.z, n = Math.ceil(Math.hypot(u - ax, v - az) / 0.072); for (let i = 1; i <= n; i++) {
   const tx = ax + (u - ax) * i / n, tz = az + (v - az) * i / n;
   mover.move(p, tx - p.x, tz - p.z), assert(Math.hypot(p.x - tx, p.z - tz) < 5e-5, "guide obstruction at " + [tx, tz]), seen.add(p.supportId);
  }
 }
 return assert.equal(p.supportId, id), assert(Math.abs(start - p.y) < 1e-5), [...seen];
}
for (const lite of [!1, !0]) test("G \xB7 " + (lite ? "Lite" : "Full") + " \xB7 dining aisle and ground bypass stay separate from the side stair", () => {
 const mover = movement(lite), { byId } = createRoadIndex({ recurve: !0 }), strokes = ["yum-lane", "rimba-north"].map((k) => guidePath(byId.get(k), !0)); for (const h of [1.76, 1.18]) {
  const inside = travel(mover, strokes[0], "yum-foyer", h); for (const key of ["yum-hall", "yum-rear"]) assert(inside.includes(key));
  assert.deepEqual(travel(mover, strokes[1], "ground", h), ["ground"]); const side = travel(mover, YUM_RIMBA_SIDE_PATH, "ground", h);
  for (const key of ["yum-rimba-landing", "yum-rimba-step-1", "yum-rimba-step-2"]) assert(side.includes(key));
 }
});
