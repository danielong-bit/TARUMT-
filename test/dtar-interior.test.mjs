import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { workshop } from "../src/teaching-courts/bay-kit.mjs";
import { installHall } from "../src/teaching-courts/hall.mjs";
import { dtarSupports } from "../src/teaching-courts/dtar-porch.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
function build(lite) {
 const scene = new T.Group(), kit = workshop(T, { scene, present: new T.Group(), after: new T.Group(), lite, block() { } }); installHall(kit, [0, 0], { gradePorch: !0 });
 const { solids } = kit.finish(), field = createSupportField({ surfaces: dtarSupports([0, 0]) }), mover = createVerticalMover({ field, colliders: solids }); scene.updateMatrixWorld(!0);
 function shoot(point, direction) {
  const hit = new T.Raycaster(new T.Vector3(...point), new T.Vector3(...direction).normalize(), 0, 30).intersectObjects(scene.children, !1)[0];
  return assert(hit, "Expected a surface at " + point), hit;
 }
 return { shoot, mover };
}
for (const lite of [!1, !0]) test("DTAR: red stage flight joins the deck but not the public cross aisle, lite=" + lite, () => {
 const { shoot, mover } = build(lite), rise = (1.082 - 0.135) / 6; for (let i = 0; i < 6; i++) {
  const x = 9.888 + i * 0.27, y = 0.135 + (i + 1) * rise; for (const z of [-1.19, 0, 1.19]) {
   const tread = shoot([x + 0.135, 2, z], [0, -1, 0]), riser = shoot([8, y - 0.5 * rise, z], [1, 0, 0]);
   assert(Math.abs(tread.point.y - y) < 1e-5 && Math.abs(riser.point.x - x) < 1e-5), assert(tread.face.normal.y > 0.999 && riser.face.normal.x < -0.999), assert.equal(tread.object.material.name, "Teaching / cloth");
  }
 }
 assert(Math.abs(shoot([11.59, 2, 0], [0, -1, 0]).point.y - 1.082) < 1e-5);
 for (const z of [-2.254, 2.254]) { const front = shoot([8, 0.61, z], [1, 0, 0]); assert(front.point.x > 9.85 && front.point.x < 9.888); }
 for (const side of [-1, 1]) {
  const p = {};
  assert(mover.place(p, { x: 8.63, z: 0, id: "dtar-hall-floor" })), mover.move(p, 0, side * 12.49), assert(Math.abs(p.z - side * 12.49) < 1e-5 && p.supportId === "dtar-hall-floor"), mover.move(p, 0, -side * 12.49), assert(Math.abs(p.z) < 1e-5), mover.move(p, 3, 0), assert(p.x > 9.45 && p.x < 9.59 && p.supportId === "dtar-hall-floor"), assert(!mover.place({}, { x: 10.21, z: side * 0.58, id: "dtar-hall-floor" }));
 }
}); for (const lite of [!1, !0]) test("DTAR: return display and two window banks face the hall, timber fronts have a curved underside, lite=" + lite, () => {
 const { shoot, mover } = build(lite), display = shoot([8.63, 1.815, 0], [-12.402 - 8.63, 5.735 - 1.815, 0]);
 assert.equal(display.object.material.name, "Teaching / metal"), assert(Math.abs(display.point.x + 12.402) < 1e-4 && display.face.normal.x > 0.999); for (const s of [-1, 1]) {
  for (const z of [0, s * 8.53]) { const panel = shoot([-11.5, 1.35, z], [-1, 0, 0]); assert(panel.object.material.name === "Teaching / wood" && panel.point.x >= -12.8 && panel.point.x < -12.77); }
  const person = {};
  assert(mover.place(person, { x: -11.5, z: s * 3.2, id: "dtar-hall-floor" })), mover.move(person, -4.1, 0), assert(Math.abs(person.x + 15.6) < 1e-5 && person.supportId === "dtar-porch-upper"), mover.move(person, 4.1, 0), assert(Math.abs(person.x + 11.5) < 1e-5 && person.supportId === "dtar-hall-floor");
  for (const j of [-1, 0, 1]) {
   const glazing = shoot([0, 5.737, s * 6.11 + j * 1.341], [-1, 0, 0]);
   assert.equal(glazing.object.material.name, "Teaching / metal"), assert(Math.abs(glazing.point.x + 12.598) < 1e-4 && glazing.face.normal.x > 0.999);
  }
  const edge = [8.82, 10.18, 11.66].map((v) => shoot([0, 4.22, s * v], [-1, 0, 0]));
  assert(edge.every((e) => e.object.material.name === "Teaching / wood" && e.face.normal.x > 0)), assert(edge[0].point.x < edge[1].point.x && edge[1].point.x < edge[2].point.x);
  const soffit = shoot([-11.96, 1.82, 10.25 * s], [0, 1, 0]); assert(Math.abs(soffit.point.y - 3.62) < 1e-4 && soffit.face.normal.y < -0.999);
 }
});
