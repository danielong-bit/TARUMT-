import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { buildWorld } from "../src/world.mjs";
import { FOYER_VAULT as seat } from "../src/south-courts.mjs";
import { createRoadIndex, installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { campusProfile, campusGroundHeight, configureCampusCuts, worldV7 } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { parseGate } from "../src/gate-model.mjs";
import { clearPath, manifest } from "../scripts/gate-transits.mjs";
const raw = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)), gateVisual = await parseGate(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), transit = manifest.walks.find((q) => q.id === "gate-courts-bus"), existing = JSON.parse(readFileSync(new URL("./south-routes.json", import.meta.url), "utf8")), walks = [
 [[-42.48, 17.45], [-43.65, 18.5], [-44.85, 19.73], [-44.76, 24.58], [-42.38, 29.66], [-40.1, 33.29], [-38.66, 42.2], [-37.4, 48.76], [-37.4, 54], [-39.49, 58.7]],
 [[-25.50164, 53.64759], [-37.3113, 61.03521], [-39.49, 60.5], [-46, 60.5], [-50.66, 60.5]], [[-33.25579, 71.49682], [-35.2, 68.99], [-37.4, 66.84], [-37.4, 61.97], [-39.49, 58.7]],
 [[-35.18, 54.8], [-35.18, 66.13], [-34.9, 67]], ...existing.walks.filter((w) => ["gate-court", "court-street", "volley-link"].includes(w.id)).map((w) => w.points)
];
function fixture(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), cube = new T.BoxGeometry(), plane = new T.PlaneGeometry(), colliders = [], surfaces = [], cuts = [], mat = (name = "") => new T.MeshStandardMaterial({ name, side: T.DoubleSide }), a = {
  scene, present, after, gateVisual, lite, highRelief: !0, rng: () => 0.47, mat, canvasMat: mat, sign() { },
  box(x, y, z, w, h, d, m, yaw = 0) { const q = new T.Mesh(cube, m); return q.position.set(x, y, z), q.scale.set(w, h, d), q.rotation.y = yaw, scene.add(q), q; },
  flat(x, z, w, d, m, h = 0) { const q = new T.Mesh(plane, m); return q.position.set(x, h, z), q.scale.set(w, d, 1), q.rotation.x = -Math.PI / 2, scene.add(q), q; },
  block: (x, z, w, d, yaw = 0, range = {}) => colliders.push({ x, z, w, d, yaw, ...range }), terrainCut: (q) => cuts.push({ ...q, delta: null, feather: q.feather ?? 0.1 }),
  support: (q) => surfaces.push({ ...q, y: q.y + campusProfile(...q.gradeAnchor ?? [q.x, q.z]) })
 }; buildWorld(T, a), installCampusRoads(T, a, { recurveMalinja: !0, arcade: !0 }), configureCampusCuts(cuts); const roots = [scene, present, after];
 gradeLegacyScene(T, { roots, grade: campusProfile, makeGround: !1, lite }); const court = []; for (const group of roots)
  group.updateMatrixWorld(!0), group.traverse((o) => { o.isMesh && o.name.startsWith("South Courts / Gate basketball / ") && court.push(o); });
 const field = createSupportField({ ground: campusGroundHeight, surfaces }); return { court, colliders, field, mover: createVerticalMover({ field, colliders, world: worldV7 }) };
}
for (const lite of [!1, !0]) test("V7 Court 1 / " + (lite ? "lite" : "full") + ": north foyer, gate, hood, volleyball and south openings", (t) => {
 const { court, colliders, mover, field } = fixture(lite), roofs = court.filter((q) => q.name.includes("/ roof /")), floors = court.filter((q) => q.name.includes("/ acrylic /"));
 assert.equal(roofs.length, 1), assert.equal(floors.length, 1); const frame = new T.Box3().setFromObject(roofs[0]), centre = frame.getCenter(new T.Vector3());
 assert(Math.abs(centre.x + 39.93) < 1e-3 && Math.abs(centre.z - 58.7) < 1e-3), assert(frame.min.x > -45.1 && frame.max.x < -35.1 && frame.max.y > 6.9);
 const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 1), roads = createRoadIndex({ recurve: !0 }); let nodes = 0, steps = 0;
 for (let i = 0; i <= 64; i++) for (let j = 0; j <= 100; j++) {
  const x = frame.min.x + (frame.max.x - frame.min.x) * i / 64, z = frame.min.z + (frame.max.z - frame.min.z) * j / 100;
  if (assert.equal(campusProfile(x, z), 0), assert(!roads.near([x, z], 1.54, null, "road")), Math.abs(x + 39.49) < 3.31 && Math.abs(z - seat.z) < 7.12) {
   ray.ray.origin.set(x, 0.55, z); const floor = ray.intersectObjects(floors)[0]; assert(floor && Math.abs(floor.point.y - 0.086) < 1e-3), nodes++;
  }
 }
 assert(nodes > 3500); for (const [x, z] of [...transit.negative, [-34.53, 61.18], [-39.78, 68.34]]) assert(!mover.open(x, 0, z));
 for (const { p: [x, z] } of existing.negative.slice(0, 4)) assert(mover.open(x, 0, z)); for (const line of walks) {
  assert(clearPath(line, colliders).pass); for (const path of [line, line.slice().reverse()]) {
   const p = {}, [x, z] = path[0]; assert(mover.place(p, { x, z, id: field.at(x, z).at(-1).id })); for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1], [c, d] = path[i], n = Math.ceil(Math.hypot(c - a, d - b) / 0.075); for (let j = 1; j <= n; j++) {
     const y = p.y;
     mover.move(p, (c - a) / n, (d - b) / n), assert(Math.hypot(p.x - a - (c - a) * j / n, p.z - b - (d - b) * j / n) < 5e-4), assert(p.y - y <= 0.235001 && y - p.y <= 0.255001), steps++;
    }
   }
  }
 }
 t.diagnostic(nodes + " floor/grade samples; " + steps + " two-way mover commands");
});
