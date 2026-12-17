import { campusProfile } from "./campus-height.mjs";
import { RIMBA_TILE } from "./rimba-footing.mjs";
import { RIMBA_EAST_TOE, rimbaEastToeLevel, rimbaEastToePaving } from "./rimba-east-toe.mjs";
import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
import { SURFACE } from "./campus-packs/campus-road-surfaces.mjs";
const YUM_RIMBA_SIDE_PATH = Object.freeze([ [-102.3, -0.34], [-104.91, 0.2], [-104.91, 3.52], [-104.91, 9.47], [-108.87, 9.47], [-113.1, 15.25] ].map(Object.freeze));
function installYumRimbaSide(T, a, grade = campusProfile) {
 const group = new T.Group(); group.name = "Yum Yum \xB7 Rimba right-hand approach", a.scene.add(group);
 const w = roadWriter(T, { scene: group, lite: a.lite }), identity = (x, z) => [x, z], box = (x, y, z, b2, h, d2, c) => w.box(identity, x, z, y, b2, d2, h, c), steel = 4279125, cream = 15723744, grout = 8420980, { x: cx, half, core, pavingNorth, blendNorth, rampNorth: start } = RIMBA_EAST_TOE, left = cx - half, right = cx + half, west = RIMBA_TILE.right, north = 8.67, south = 10.27, rise = 0.078, floor = grade(west, 9.47) + RIMBA_TILE.level + RIMBA_TILE.lift, upper = floor + rise * 2, lower = rimbaEastToeLevel(grade), slope = (upper - lower) / (north - start), level = (z) => lower + (Math.min(z, north) - start) * slope, paving = [11972514, 12827822, 11314581, 12104616, 12499372];
 function slab(l2, r2, n, s, yn, ys, h, c) {
  const top = [[l2, yn, n], [l2, ys, s], [r2, ys, s], [r2, yn, n]], bottom = top.map(([x, y, z]) => [x, y - h, z]); w.face(top, c, 1), w.face(bottom.slice().reverse(), c, 1, 0.7);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; w.face([top[i], bottom[i], bottom[j], top[j]], c, 1, 0.77); }
 }
 function deck(id, l2, r2, n, s, yn, ys, rows, thickness = 0.18) {
  a.support({ id: "yum-rimba-" + id, x: (l2 + r2) / 2, z: (n + s) / 2, w: r2 - l2, d: s - n, y: (yn + ys) / 2, slopeZ: (ys - yn) / (s - n), stair: id.startsWith("step-"), priority: 5 });
  const drop = id === "ramp" ? 8e-3 : 0.012; slab(l2, r2, n, s, yn - drop, ys - drop, thickness, grout); const cols = id.startsWith("step-") ? 1 : 3;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
   const a2 = n + (s - n) * i / rows + 3e-3, b2 = n + (s - n) * (i + 1) / rows - 3e-3, at = (z) => yn + (ys - yn) * (z - n) / (s - n), u = l2 + (r2 - l2) * j / cols + 25e-4, v = l2 + (r2 - l2) * (j + 1) / cols - 25e-4;
   w.face([[u, at(a2), a2], [u, at(b2), b2], [v, at(b2), b2], [v, at(a2), a2]], paving[(i + 3 * j) % 5], 1);
  }
 }
 const toeY = (x, z) => rimbaEastToePaving(x, z, grade(x, z), lower, SURFACE.walk), toe = (x, z) => [x, toeY(x, z), z], xs = [
  left, cx - 0.68, cx - 0.55, cx - core, cx - 0.31, cx - 0.2, cx - 0.1, cx, cx + 0.1, cx + 0.2, cx + 0.31, cx + core, cx + 0.55, cx + 0.68, right
 ], zs = [
  ...Array.from({ length: 5 }, (_, i) => pavingNorth + (blendNorth - pavingNorth) * i / 5), ...Array.from({ length: 8 }, (_, i) => blendNorth + (start - blendNorth) * i / 8), start
 ]; for (let j = 0; j < zs.length - 1; j++) {
  const n = zs[j], s = zs[j + 1];
  for (let i = 0; i < xs.length - 1; i++) w.face( [toe(xs[i], n), toe(xs[i], s), toe(xs[i + 1], s), toe(xs[i + 1], n)], paving[(Math.floor(i / 4) + Math.floor(j / 4)) % paving.length], 1 );
  for (const x of [left, right]) {
   const A = toe(x, n), B = toe(x, s), q = [A, B, [x, Math.min(B[1] - 0.058, grade(x, s) - 0.05), s], [x, Math.min(A[1] - 0.058, grade(x, n) - 0.05), n]];
   w.face(x === left ? q : q.reverse(), grout, 1, 0.78);
  }
 }
 deck("ramp", left, right, start, north, lower, upper, 8), deck("landing", left, right, north, south, upper, upper, 3); const mid = left - 0.44;
 deck("step-1", mid, left, north, south, floor + rise, floor + rise, 3), deck("step-2", west, mid, north, south, floor, floor, 3); for (const [x, y] of [[left, upper], [mid, floor + rise]])
  box(x + 0.037, y + 2e-3, 9.47, 0.056, 6e-3, 1.502, 15193769), box(x - 2e-3, y - 0.046, 9.47, 9e-3, 0.06, 1.59, 6250588);
 function rail(x, z, u, v, h, k, num) {
  const horizontal = z === v, dx = u - x, dz = v - z; a.block((x + u) / 2, (z + v) / 2, Math.abs(dx) + 0.086, Math.abs(dz) + 0.086);
  for (const [t, b2, c] of [[0.108, 0.047, 11449779], [0.907, 0.052, cream], [0.967, 0.069, 7626828]])
   if (horizontal) {
    const q = [[x, h + t, z - b2 / 2], [x, h + t, z + b2 / 2], [u, k + t, z + b2 / 2], [u, k + t, z - b2 / 2]], bottom = q.map(([x2, y, z2]) => [x2, y - b2, z2]);
    w.face(q, c, 1), w.face(bottom.slice().reverse(), c, 1, 0.87); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; w.face([q[i], bottom[i], bottom[j], q[j]], c, 1, 0.8); }
   } else slab(x - b2 / 2, x + b2 / 2, z, v, h + t, k + t, b2, c);
  for (let i = 0; i <= num; i++) {
   const main = i === 0 || i === num || i % 7 === 0, p = i / num, b2 = main ? 0.047 : 0.021; if (a.lite && !main && i % 2 === 1) continue; const U = x + dx * p, V = z + dz * p, y = h + (k - h) * p;
   if (box(U, y + (main ? 0.456 : 0.494), V, b2, main ? 0.928 : 0.79, b2, main ? steel : cream), main) {
    const bottom = grade(U, V) - 0.04; y - bottom > 0.18 && box(U, (bottom + y - 0.08) / 2, V, 0.105, y - bottom - 0.08, 0.105, steel);
   }
  }
 }
 const L = left + 0.06, R = right - 0.06, N = north + 0.06, S = south - 0.06; for (const x of [L, R]) rail(x, start, x, N, lower, upper, 34);
 rail(R, N, R, S, upper, upper, 11), rail(L, S, R, S, upper, upper, 11); for (const z of [N, S]) rail(west + 0.025, z, L, z, floor, upper, 8);
 const roof = (z) => 2.1 + 0.036 * (z - 1.7), l = left - 0.29, r = right + 0.29, front = 1.7, end = 10.45;
 slab(l, r, front, end, roof(front), roof(end), 0.075, 13881799), slab(west - 0.21, l, 8.47, end, roof(8.47), roof(end), 0.075, 13881799);
 for (const x of [l + 0.025, r - 0.025]) slab(x - 0.03, x + 0.03, front, end, roof(front) + 0.02, roof(end) + 0.02, 0.14, steel); for (const x of [L, R]) {
  slab(x - 0.042, x + 0.042, front, end, roof(front) - 0.068, roof(end) - 0.068, 0.12, steel); for (const z of [start + 0.04, N, S]) {
   const bottom = grade(x, z) - 0.06, top = roof(z) - 0.16;
   box(x, (bottom + top) / 2, z, 0.088, top - bottom, 0.088, steel), box(x, level(z) + 0.051, z, 0.14, 0.11, 0.14, 8949132), box(x, top - 0.085, z, 0.133, 0.16, 0.133, steel);
  }
 }
 for (let i = 0; i < 15; i++) { const z = front + 0.12 + (end - front - 0.24) * i / 14, x = z > 8.47 ? west - 0.21 : l; box((x + r) / 2, roof(z) - 0.103, z, r - x, 0.061, 0.064, steel); }
 for (let j = 0; j < 9; j++) { const x = l + 0.144 + j * (r - l - 0.288) / 8; slab(x - 0.012, x + 0.012, front, end, roof(front) + 0.019, roof(end) + 0.019, 0.023, 10989226); }
 const px = -106.58, pz = 11.045, base = grade(px, pz) - 0.04, lip = floor + 0.34, b = 1.41, d = 0.49; box(px, (lip + base - 0.058) / 2, pz, b - 0.025, lip - base - 0.058, d - 0.025, 14933965);
 for (const side of [-1, 1])
  box(px, lip - 0.028, pz + side * (d - 0.063) / 2, b, 0.06, 0.063, cream), box(px + side * (b - 0.063) / 2, lip - 0.028, pz, 0.063, 0.06, d - 0.126, cream);
 box(px, lip - 0.055, pz, b - 0.126, 0.021, d - 0.126, 5785658); for (let i = 0; i < 6; i++) {
  const x = px - 0.513 + i * 0.206; for (let j = 0; j < 5; j++) {
   const phi = j * 1.257 + i * 2.32, dx = 0.133 * Math.cos(phi), dz = 0.133 * Math.sin(phi), s = 0.07 + 0.055 * Math.sin(i * 1.79 + j * 4); w.face(
    [ [x, lip - 0.05, pz], [x + dx * 0.5 - dz * 0.23, lip + s, pz + dz * 0.5 + dx * 0.23], [x + dx, lip + s * 0.79, pz + dz], [x + dx * 0.5 + dz * 0.23, lip + s, pz + dz * 0.5 - dx * 0.23] ],
    [6390085, 7702861, 5399873, 9608279][(i + j) % 4], 1
   );
  }
 }
 return a.block(px, pz, b, d), w.finish();
}
export { YUM_RIMBA_SIDE_PATH, installYumRimbaSide };
