import { test } from "node:test";
import assert from "node:assert/strict";
import { addEast } from "../src/campus-packs/infill-east.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34];
function sample(lite) {
 const labels = [], chairs = [], tables = [], blockers = [], disc = [];
 function local(x, y, angle = 0) {
  const [cx, cz] = map(x, y), c = Math.cos(angle), s = Math.sin(angle), active = x === 1563.1 && y === 482.15, nop = () => { }; return {
   point: (u, z) => [cx + u * c + z * s, cz - u * s + z * c], slab: nop, wall: nop, beam: nop, roof: nop, pane: nop,
   put: (x2, y2, z, w, h, d, k) => {
    active && ((k === "#2c5586" || k === "#285f99") && y2 === 0.527 && chairs.push({ x: x2, y: y2, z, w, h, d, k }), y2 === 0.886 && d > 1.9 && tables.push({ x: x2, y: y2, z, w, h, d, k }));
   }, word: (t) => { active && t && labels.push(t); }, block: (...q) => { active && blockers.push(q); }, cylinder: (x2, y2, z, w) => { active && w > 1.1 && disc.push([x2, y2, z, w]); }
  };
 }
 return addEast({ local }, { lite }, map, []), { labels, chairs, tables, blockers, disc };
}
test("SC: historical serving-bay cues, separate blue chairs and long laminate tables retain route footprints", () => {
 const a = sample(!0), b = sample(!1); assert.deepEqual(a, b);
 for (const k of ["CASUARINA   /   SC", "MASAKAN MALAYSIA", "MIXED RICE", "CHICKEN RICE & NOODLES", "CONVENIENCE STORE"]) assert.ok(a.labels.includes(k));
 assert.equal(a.chairs.length, 80), assert.equal(a.tables.length, 20), assert.equal(a.disc.length, 0); for (const t of a.tables)
  assert.equal(a.chairs.filter((q) => Math.abs(q.x - t.x) < 1.05 && Math.abs(q.z - t.z) < 1.004).length, 4), assert.ok(a.blockers.some(([x, z, w, d]) => t.x === x && t.z === z && w === 2.17 && d === 2.01));
});
