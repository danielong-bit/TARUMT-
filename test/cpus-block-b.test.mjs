import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusRoads, mapRoad } from "../src/campus-packs/campus-roads.mjs";
import { createRoadPlantFit } from "../src/campus-packs/campus-road-ecology.mjs";
import { installCpusCourt } from "../src/campus-packs/cpus.mjs";
import { installBlockB } from "../src/campus-packs/block-b.mjs";
import { BLOCK_B_VIEW, installBlockBWalk } from "../src/block-b-walk.mjs";
import { roadFoley } from "../src/campus-packs/road-foley.mjs";
import { campusProfile as grade, campusGroundHeight, worldV7, groundGradeRefinements } from "../src/campus-height.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
const walk = [[-140, 34.85], [-138.58, 34.85], [-134.6, 31.9], BLOCK_B_VIEW.p], palm = mapRoad(331, 727), lamp = [-122.1, 35.18];
for (const lite of [!0, !1]) test("CPUS east spur \u2194 B west porch: shaded bend, no grass or steep bank, lite=" + lite, (t) => {
 const scene = new T.Group(), colliders = [], api = {
  scene, present: new T.Group(), after: new T.Group(), lite, highRelief: !0, sign() { }, block: (x, z, w, d, yaw = 0, opts = {}) => colliders.push({ x, z, w, d, yaw, ...opts })
 }, { routes } = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }); installCpusCourt(T, api), installBlockB(T, api); const [bx, bz] = mapRoad(396, 718); api.block(bx, bz, 12.8, 14);
 const fit = createRoadPlantFit({ recurve: !0 }); assert.deepEqual(fit.fit("palm", ...palm, 0.46 * 0.95), palm), api.block(...palm, 0.25 * 0.95 * 1.15, 0.25 * 0.95 * 1.15);
 const paved = scene.children.filter((o) => /^Campus streets \/ -[23]:0:0$/.test(o.name)), streets = new T.Group();
 streets.add(...paved), gradeLegacyScene(T, { roots: [streets], grade, lite, makeGround: !1 }), streets.updateMatrixWorld(!0), installBlockBWalk(T, api, grade);
 const step = lite ? 5 : 3.5, bounds = [-410 + Math.floor(264 / step) * step, -290 + Math.floor(316 / step) * step, -114, 42], terrain = makeCampusGround(T, grade, { bounds, near: bounds, step, refineRects: groundGradeRefinements }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.6), mover = createVerticalMover({ world: worldV7, field: createSupportField({ ground: campusGroundHeight }), colliders });
 for (const [x, z] of [palm, lamp, [bx, bz]]) assert(!mover.open(x, grade(x, z), z), "solid removed at " + [x, z]); let steps = 0, casts = 0, missing = 0, first = null, bank = 0, slope = 0;
 for (const offset of [-0.42, 0, 0.42]) {
  const p = {}, path = walk.map(([x, z]) => [x, z + offset]); assert(mover.place(p, { x: path[0][0], z: path[0][1], id: "ground" }));
  for (const [u, v] of [...path.slice(1), ...path.slice(0, -1).reverse()]) {
   const a = p.x, b = p.z, len = Math.hypot(u - a, v - b), n = Math.ceil(len / 0.065); for (let i = 1; i <= n; i++) {
    const x = a + (u - a) * i / n, z = b + (v - b) * i / n, prev = p.y;
    if (mover.move(p, x - p.x, z - p.z), assert(Math.hypot(p.x - x, p.z - z) < 1e-6 && p.supportId === "ground", "stuck at " + [x, z]), steps++, slope = Math.max(slope, Math.abs(p.y - prev) * n / len), offset === 0) {
     const dx = 0.76 * (v - b) / len, dz = 0.76 * (u - a) / len; bank = Math.max(bank, Math.abs(grade(x + dx, z - dz) - grade(x - dx, z + dz)) / 1.52);
    }
    if (i % 3 || x <= -138.82 || x >= -121.53) continue; ray.ray.origin.set(x, p.y + 0.29, z), casts++;
    const stone = ray.intersectObjects(paved, !1)[0]?.point.y, grass = ray.intersectObject(terrain, !1)[0]?.point.y;
    stone > grass + 2e-3 && stone <= p.y + 0.095 && routes.surface(x, z) === "tile" && roadFoley(x, z).surface === "concrete" || (first ??= { x, z, stone, grass, sound: roadFoley(x, z).surface }, missing++);
   }
  }
 }
 t.diagnostic(JSON.stringify({ steps, casts, missing, first, slope, bank })), assert.equal(missing, 0, "Missing or buried paving: " + JSON.stringify(first)), assert(bank < 0.055 && slope < 0.095, "bad crossfall or grade: " + JSON.stringify({ bank, slope })), assert(grade(...walk[0]) - grade(...walk.at(-1)) > 0.7, "existing H and B levels remain distinct");
});
