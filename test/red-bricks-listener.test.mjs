import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { installWestGrade, WEST_GRADE_ANCHOR } from "../src/west-grade.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusPositionSound as hear } from "../src/campus-listener.mjs";
for (const lite of [!0, !1]) test("Red Bricks: tiled hall and low garden pavilion have separate rain cover, lite=" + lite, (t) => {
 const scene = new T.Group(), api = { scene, lite, highRelief: !0, present: new T.Group(), after: new T.Group(), block() { }, terrainCut() { }, sign() { }, support() { } };
 installTeachingCourts(T, api);
 const { surfaces } = installWestGrade(T, api), pavilion = surfaces.find((s) => s.id === "west-g-pavilion"), hall = scene.children.filter((o) => o.name.startsWith("The Red Bricks \xB7 Block G / ")), garden = scene.children.filter((o) => o.name.startsWith("West Garden \xB7 Red Bricks / ")), group = new T.Group();
 group.add(...hall, ...garden), gradeLegacyScene(T, { roots: [group], grade, lite, makeGround: !1 }), group.updateMatrixWorld(!0);
 const floor = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.47), roof = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0), 0, 3.9), y = grade(...WEST_GRADE_ANCHOR); let n = 0;
 function under(a, b, meshes, height) {
  const tiles = meshes.filter((o) => o.name.endsWith(" / tile")), ceiling = meshes.filter((o) => /\/ (paint|stone)$/.test(o.name)); for (let i = 0; i <= 60; i++) {
   const x = a[0] + (b[0] - a[0]) * i / 60, z = a[1] + (b[1] - a[1]) * i / 60;
   floor.ray.origin.set(x, height + 0.28, z), roof.ray.origin.set(x, height + 1.68, z), assert(floor.intersectObjects(tiles).length, "no tile " + [x, z]), assert(roof.intersectObjects(ceiling).length, "open air " + [x, z]);
   for (const era of [0, 1]) { const q = hear(x, z, 0.21, era, -285, -78); assert(q.roof > 0.99 && q.surface === "tile", "incorrect floor or cover " + [x, z]), n++; }
  }
 }
 under([-185.78, -18.22], [-185.78, 5.44], hall, y), under([-184.62, -6.46], [-177.72, -6.46], hall, y), under([-190.91, 15.963], [-187.99, 15.963], garden, y + pavilion.y), under([-189.47, 14.51], [-189.47, 17.41], garden, y + pavilion.y);
 for (const [x, z] of [ [-185.78, -21.22], [-174.08, -6.46], [-184.62, 6.06], [-184.62, 9.4], [-184.62, 13.4], [-181.28, 14.8], [-184.62, 18.7], [-186.53, 15.963], [-189.47, 18.7] ])
  assert.equal(hear(x, z, 0, 1, -285, -78).roof, 0, "rain cover spilled past tiles " + [x, z]);
 let last = 0; for (let i = 0; i <= 60; i++) { const q = hear(-185.78, -19.02 + i * 0.012, 0, 1, -285, -78); assert(q.roof >= last && q.roof - last < 0.04), last = q.roof; }
 assert.equal(last, 1), t.diagnostic(n + " sheltered samples across four routes; stairs and return open");
});
