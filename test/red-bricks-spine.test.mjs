import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusRoads, mapRoad } from "../src/campus-packs/campus-roads.mjs";
import { installCpusCourt } from "../src/campus-packs/cpus.mjs";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { roadFoley } from "../src/campus-packs/road-foley.mjs";
import { campusProfile as grade, campusGroundHeight, worldV7, groundGradeRefinements } from "../src/campus-height.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { WEST_CUT } from "../src/west-grade.mjs";
const line = [[213, 568], [213, 606], [213, 637], [210, 656], [208, 697]].map((p) => mapRoad(...p));
for (const lite of [!0, !1]) test("DK \u2192 east flank of Red Bricks \u2192 CPUS is paved both ways, lite=" + lite, (t) => {
 const scene = new T.Group(), colliders = [], api = {
  scene, present: new T.Group(), after: new T.Group(), lite, highRelief: !0, sign() { }, block: (x, z, w, d, yaw = 0, opts = {}) => colliders.push({ x, z, w, d, yaw, ...opts })
 }, { routes } = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }); installCpusCourt(T, api), installTeachingCourts(T, api);
 const paved = scene.children.filter((o) => o.name.startsWith("Campus streets / -3:") && o.name.endsWith(":0")), streets = new T.Group();
 streets.add(...paved), gradeLegacyScene(T, { roots: [streets], grade, lite, makeGround: !1 }), streets.updateMatrixWorld(!0);
 const step = lite ? 5 : 3.5, bounds = [-410 + Math.floor(221 / step) * step, -290 + Math.floor(261 / step) * step, -160, 35], terrain = makeCampusGround(T, grade, { bounds, near: bounds, step, cutRects: [WEST_CUT], refineRects: groundGradeRefinements }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.6), mover = createVerticalMover({ world: worldV7, field: createSupportField({ ground: campusGroundHeight }), colliders });
 let steps = 0, casts = 0, missing = 0, first = null; for (const offset of [-0.52, 0, 0.52]) {
  const p = {}, path = line.map(([x, z]) => [x + offset, z]); assert(mover.place(p, { x: path[0][0], z: path[0][1], id: "ground" }));
  for (const [u, v] of [...path.slice(1), ...path.slice(0, -1).reverse()]) {
   const a = p.x, b = p.z, n = Math.ceil(Math.hypot(u - a, v - b) / 0.072); for (let i = 1; i <= n; i++) {
    const x = a + (u - a) * i / n, z = b + (v - b) * i / n;
    if (mover.move(p, x - p.x, z - p.z), assert(Math.hypot(p.x - x, p.z - z) < 1e-6 && p.supportId === "ground", "stuck at " + [x, z]), steps++, i % 3) continue;
    ray.ray.origin.set(x, p.y + 0.29, z), casts++; const stone = ray.intersectObjects(paved, !1)[0]?.point.y, grass = ray.intersectObject(terrain, !1)[0]?.point.y;
    stone > grass + 2e-3 && stone <= p.y + 0.11 && routes.surface(x, z) === "tile" && roadFoley(x, z).surface === "concrete" || (first ??= { x, z, stone, grass, sound: roadFoley(x, z).surface }, missing++);
   }
  }
 }
 t.diagnostic(JSON.stringify({ steps, casts, missing, first })), assert.equal(missing, 0, "Missing or buried paving: " + JSON.stringify(first));
});
