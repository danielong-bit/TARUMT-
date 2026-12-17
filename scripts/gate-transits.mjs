import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { openAt, moveOnGrid, bounds, radius } from "../src/motion.mjs";
const manifest = JSON.parse(fs.readFileSync(new URL("../test/gate-transits.json", import.meta.url), "utf8")), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), sq = (x) => x * x, fix = (x) => +x.toFixed(7), finite = (q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite), sha = (q) => createHash("sha256").update(JSON.stringify(q)).digest("hex"), rect = (b) => {
 const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), w = b.w / 2, h = b.d / 2;
 return assert.ok([b.x, b.z, c, s, w, h].every(Number.isFinite) && w > 0 && h > 0, "Invalid collider"), { x: b.x, z: b.z, c, s, w, h, xr: Math.abs(c) * w + Math.abs(s) * h, zr: Math.abs(s) * w + Math.abs(c) * h };
};
function segmentDistanceSquared(x, z, u, v, w, h) {
 const dx = u - x, dz = v - z, len2 = dx * dx + dz * dz; let t0 = 0, t1 = 1; if (Math.abs(dx) < 1e-12)
  Math.abs(x) > w && (t0 = 2);
 else { const a = (-w - x) / dx, b = (w - x) / dx; t0 = Math.max(t0, Math.min(a, b)), t1 = Math.min(t1, Math.max(a, b)); }
 if (Math.abs(dz) < 1e-12)
  Math.abs(z) > h && (t0 = 2);
 else { const a = (-h - z) / dz, b = (h - z) / dz; t0 = Math.max(t0, Math.min(a, b)), t1 = Math.min(t1, Math.max(a, b)); }
 if (t0 <= t1) return 0; let value = Math.min(sq(Math.max(0, Math.abs(x) - w)) + sq(Math.max(0, Math.abs(z) - h)), sq(Math.max(0, Math.abs(u) - w)) + sq(Math.max(0, Math.abs(v) - h)));
 if (len2 === 0) return value; for (let i = 0; i < 4; i++) {
  const a = (i & 1 ? w : -w) - x, b = (i & 2 ? h : -h) - z, t = Math.min(1, Math.max(0, (a * dx + b * dz) / len2)); value = Math.min(value, sq(a - dx * t) + sq(b - dz * t));
 }
 return value;
}
function clearPath(points, colliders) {
 let nearest = 1 / 0, owner = null, segment = -1, length = 0, tested = 0, pairs = 0;
 const boxes = colliders.map(rect), local = (point, b) => [(point[0] - b.x) * b.c - (point[1] - b.z) * b.s, (point[0] - b.x) * b.s + (point[1] - b.z) * b.c]; for (let i = 1; i < points.length; i++) {
  const a = points[i - 1], b = points[i], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), z0 = Math.min(a[1], b[1]), z1 = Math.max(a[1], b[1]), boundary = Math.min(x0 - bounds.left, bounds.right - x1, z0 - bounds.near, bounds.far - z1);
  length += d(a, b), boundary < nearest && (nearest = boundary, owner = "bounds", segment = i - 1); for (let j = 0; j < boxes.length; j++) {
   const r = boxes[j]; if (pairs++, x1 + nearest < r.x - r.xr || x0 - nearest > r.x + r.xr || z1 + nearest < r.z - r.zr || z0 - nearest > r.z + r.zr) continue; tested++;
   const dd = segmentDistanceSquared(...local(a, r), ...local(b, r), r.w, r.h); dd < nearest * nearest && nearest >= 0 && (nearest = Math.sqrt(dd), owner = j, segment = i - 1);
  }
 }
 return { pass: nearest >= radius, sceneUnits: fix(length), minExtraGap: fix(nearest - radius), segment, owner, tested, pairs };
}
function walkBack(points, colliders, stride = 0.115) {
 const start = points[0], p = { x: start[0], z: start[1] }, journey = points.concat(points.slice(0, -1).reverse()); let maxError = 0, steps = 0, firstFail = null;
 for (let i = 1; i < journey.length; i++) {
  const a = journey[i - 1], b = journey[i], n = Math.max(1, Math.ceil(d(a, b) / stride)), dx = (b[0] - a[0]) / n, dz = (b[1] - a[1]) / n; for (let k = 1; k <= n; k++) {
   moveOnGrid(p, dx, dz, colliders), steps++; const drift = Math.hypot(p.x - a[0] - dx * k, p.z - a[1] - dz * k);
   drift > maxError && (maxError = drift), drift > 2e-3 && !firstFail && (firstFail = { segment: i - 1, at: [p.x, p.z].map(fix) });
  }
 }
 const home = Math.hypot(p.x - start[0], p.z - start[1]); return { pass: maxError < 2e-3 && home < 2e-3, steps, home: fix(home), maxError: fix(maxError), firstFail };
}
function inspectWalk(walk, state) {
 const { id, points, stops, negative } = walk; assert.ok(points.length > 1 && points.every(finite), "Invalid transit points: " + id);
 const origin = d(points[0], [state.x, state.z]) < 1e-5, markers = stops.map(({ label, index, zone }) => {
  const [x, z] = points[index], known = state.campusZones?.find((item) => item.id === zone), b = known?.bounds;
  return { label, index, ok: !zone || !!(b && x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) };
 }), controls = negative.filter((p) => openAt(...p, state.colliders)), proof = clearPath(points, state.colliders), simulation = walkBack(points, state.colliders), pass = origin && markers.every((r) => r.ok) && !controls.length && proof.pass && simulation.pass;
 return { id, pass, origin, markers, negativeCount: negative.length, unexpectedOpen: controls, proof, simulation };
}
function auditTransit({ env, state }, walks = manifest.walks) {
 const results = walks.map((walk) => inspectWalk(walk, state)), summary = { walks: walks.length, passed: results.filter((r) => r.pass).length, markers: results.reduce((n, r) => n + r.markers.length, 0), negatives: results.reduce((n, r) => n + r.negativeCount, 0), sceneUnitsBothWays: fix(2 * results.reduce((n, r) => n + r.proof.sceneUnits, 0)), steps: results.reduce((n, r) => n + r.simulation.steps, 0), minExtraGap: Math.min(...results.map((r) => r.proof.minExtraGap)) };
 return { env, summary, manifestSHA: sha(walks), colliderSHA: sha(state.colliders), colliders: state.colliders.length, results, replays: walks.map(({ id, points }) => ({ id, points })) };
}
if (path.resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) {
 const [input, out] = process.argv.slice(2), report = auditTransit(JSON.parse(fs.readFileSync(input, "utf8")));
  out && (fs.mkdirSync(path.dirname(out), { recursive: !0 }), fs.writeFileSync(out, JSON.stringify(report, null, 2) + `
`));
 for (const r of report.results) console.log(r.pass ? "\u2713" : "\u2715", r.id, r.proof.sceneUnits, "gap", r.proof.minExtraGap, "home", r.simulation.home, r.pass ? "" : JSON.stringify(r));
 console.log(JSON.stringify(report.summary)), report.summary.passed !== report.summary.walks && (process.exitCode = 1);
}
export { auditTransit, clearPath, inspectWalk, manifest, segmentDistanceSquared, walkBack };
