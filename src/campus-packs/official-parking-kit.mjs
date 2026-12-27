import { LOT_PLANS, localPoint, bayCorners } from "./official-parking-layout.mjs";
import { OFFICIAL_PARKING, parkingContains } from "./official-parking.mjs";
import { groundedCompact } from "./parked-compact-pose.mjs";
import { createRoadIndex } from "./campus-road-math.mjs";
import { TAU, makeGeo } from "./pack-util.mjs";
function indexGround(T, patch, fallback) {
 if (!patch) return fallback;
 const p = patch.geometry.attributes.position, j = patch.geometry.index, grid = new Map(), v = new T.Vector3();
 patch.updateWorldMatrix(!0, !1);
 const pt = (i) => v.fromBufferAttribute(p, i).applyMatrix4(patch.matrixWorld).toArray();
 for (let i = 0; i < j.count; i += 3) {
  const a = pt(j.getX(i)), b = pt(j.getX(i + 1)), c = pt(j.getX(i + 2)), dx = b[0] - a[0], dz = b[2] - a[2], ex = c[0] - a[0], ez = c[2] - a[2], den = dx * ez - dz * ex;
  if (Math.abs(den) < 1e-10) continue;
  const tri = [a, dx, dz, ex, ez, b[1] - a[1], c[1] - a[1], den];
  for (let u = Math.floor(Math.min(a[0], b[0], c[0]) / 4); u <= Math.floor(Math.max(a[0], b[0], c[0]) / 4); u++)
   for (let w = Math.floor(Math.min(a[2], b[2], c[2]) / 4); w <= Math.floor(Math.max(a[2], b[2], c[2]) / 4); w++) { const k = u + ":" + w; grid.has(k) || grid.set(k, []); grid.get(k).push(tri); }
 }
 return (x, z) => {
  for (const [a, dx, dz, ex, ez, dy, ey, den] of grid.get(Math.floor(x / 4) + ":" + Math.floor(z / 4)) || []) {
   const u = ((x - a[0]) * ez - (z - a[2]) * ex) / den, w = (dx * (z - a[2]) - dz * (x - a[0])) / den;
   if (u >= -1e-6 && w >= -1e-6 && u + w <= 1.000001) return a[1] + u * dy + w * ey;
  }
  return fallback(x, z);
 };
}
const batch = (T, parent, name) => {
 const p = [], c = [], col = new T.Color();
 return {
  face(pts, tone, m = 0, f = 1) { if (tone === 0x33383a) return; col.setHex(tone); for (let i = 1; i < pts.length - 1; i++) for (const v of [pts[0], pts[i], pts[i + 1]]) p.push(...v), c.push(col.r * f, col.g * f, col.b * f); },
  finish() { if (!p.length) return; const o = new T.Mesh(makeGeo(T, { p, c }), new T.MeshStandardMaterial({ name, vertexColors: !0, side: T.DoubleSide, roughness: .73 })); o.name = name; o.castShadow = !0; o.receiveShadow = !name.includes("tyre"); parent.add(o); }
 };
};
const prism = (w, feet, top, bot, tone) => {
 const a = feet.map(([x, z], i) => [x, typeof top == "number" ? top : top[i], z]), b = feet.map(([x, z], i) => [x, typeof bot == "number" ? bot : bot[i], z]);
 w.face(a, tone); for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; w.face([a[i], b[i], b[j], a[j]], tone, 0, .89); }
};
const rect = (x, z, w, d, yaw = 0) => bayCorners({ x, z, w, d, yaw }), circle = (x, z, r, n = 8) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * TAU / n) * r, z + Math.sin(i * TAU / n) * r]);
function scooter(w, b, h) {
 const { x, z, yaw } = b, sy = h(x, z);
 for (const al of [-.63, .63]) {
  const [a, b2] = localPoint(x, z, yaw, 0, al), r = .258, n = 14;
  const rings = [-.058, .058].map((sd) => Array.from({ length: n }, (_, i) => { const ag = (i + .5) * TAU / n, [x1, z1] = localPoint(a, b2, yaw, sd, r * Math.sin(ag)); return [x1, r * Math.cos(ag), z1]; }));
  const base = Math.max(...rings.flat().map(([xx, yy, zz]) => h(xx, zz) - yy));
  for (const rg of rings) for (const v of rg) v[1] += base;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; w.face([rings[0][i], rings[1][i], rings[1][j], rings[0][j]], 0x24252a); }
  for (const rg of rings) w.face(rg, 0x24252a), w.face(rg.map(([u, y, v]) => [.55 * (u - a) + a, .55 * (y - base) + base, .55 * (v - b2) + b2]), 0x82918b);
 }
 for (const [u, v, sw, sl, bot, top, col] of [[0, 0, .42, 1.33, .27, .43, 0x4a6b75], [0, -.3, .46, .65, .43, .69, 0x594f43], [0, .48, .38, .22, .4, .85, 0x61727b], [0, .47, .64, .1, .85, .92, 0x3b403d]]) {
  const [xx, zz] = localPoint(x, z, yaw, u, v); prism(w, rect(xx, zz, sw, sl, yaw), sy + top, sy + bot, col);
 }
}
export const PARKING_OCCUPIED = { 3: [0, 1], 23: [0, 1, 3], 171: [0, 2], 174: [21, 13, 24, 10, 16, 5], 180: [12, 10, 14, 7, 17, 25], 185: [3, 5, 10], 192: [0, 2], 193: [0, 4], 195: [19, 33, 28, 7], 354: [15, 25, 18, 12, 22, 8], 356: [7, 3, 6], 891: [3, 6, 1, 11] };
function gap(A, B) {
 const ac = Math.cos(A.yaw || 0), as = Math.sin(A.yaw || 0), bc = Math.cos(B.yaw || 0), bs = Math.sin(B.yaw || 0); let v = -1 / 0;
 for (const [u, w] of [[ac, -as], [as, ac], [bc, -bs], [bs, bc]]) v = Math.max(v, Math.abs((B.x - A.x) * u + (B.z - A.z) * w) - .5 * (A.w * Math.abs(ac * u - as * w) + A.d * Math.abs(as * u + ac * w) + B.w * Math.abs(bc * u - bs * w) + B.d * Math.abs(bs * u + bc * w)));
 return v;
}
export function installOfficialParkingKit(T, api, grade) {
 const common = api.scene, people = api.present ?? common, roads = createRoadIndex({ recurve: !0 }), ground = indexGround(T, common.getObjectByName("Official parking / grade-registered ground"), grade), props = api.parkingObstacles ?? [], seen = [], stats = [];
 for (const l of LOT_PLANS) {
  const lot = OFFICIAL_PARKING.find((p) => p.sourceSeq === l.id), car = batch(T, people, "V17 lot tyre + shell " + l.id), kerb = batch(T, common, "Official lot curb " + l.id), land = batch(T, common, "Official lot gardens " + l.id), cnt = { id: l.id, bays: l.bays.length, cars: 0, motorcycles: 0, curbs: 0, lamps: 0, plants: 0 };
  const ok = (box, pad = .04) => ![...props, ...seen].some((o) => Math.abs(o.x - box.x) < (o.w + o.d + box.w + box.d) / 2 + pad && Math.abs(o.z - box.z) < (o.w + o.d + box.w + box.d) / 2 + pad && (o.maxY ?? 1 / 0) > grade(box.x, box.z) + .15 && (o.minY ?? -1 / 0) < grade(box.x, box.z) + 2.3 && gap(box, o) < pad);
  const addB = (sp, grp) => { seen.push(sp); api.block?.(sp.x, sp.z, sp.w, sp.d, sp.yaw ?? 0, grp ? { parkingVehicle: grp } : {}); };
  for (const [ord, i] of PARKING_OCCUPIED[l.id].entries()) {
   const b = l.bays[i]; if (!b) continue; const kind = l.id === 195 ? "parcel-motorcycle" : "parcel-car";
   if (l.id === 195) scooter(car, b, ground), addB({ ...b, w: .67, d: 1.84 }, kind), cnt.motorcycles++;
   else groundedCompact(car, { block: (x, z, w, d, yaw) => addB({ x, z, w, d, yaw }, kind) }, b.x, b.z, b.yaw, (i + l.id) % 4, (i * 3 + ord + l.id) % 10, ground), cnt.cars++;
  }
  const spots = [], res = [];
  for (let ei = 0; ei < lot.polygon.length; ei++) {
   const a = lot.polygon[ei], b = lot.polygon[(ei + 1) % lot.polygon.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len <= 1.9) continue;
   const n = Math.ceil(len / .9), dx = (b[0] - a[0]) / n, dz = (b[1] - a[1]) / n, yaw = Math.atan2(dx, dz), mag = Math.hypot(dx, dz); let run = !1;
   for (let i = 0; i < n; i++) {
    const x = a[0] + dx * (i + .5), z = a[1] + dz * (i + .5), B = { x, z, w: .18, d: len / n, yaw };
    if (Math.hypot(x - l.entry.from[0], z - l.entry.from[1]) <= 3 || Math.hypot(x - l.entry.to[0], z - l.entry.to[1]) <= 3 || roads.near([x, z], .8) || !ok(B, .15)) { run = !1; continue; }
    const ft = rect(x, z, B.w, B.d, B.yaw), ys = ft.map((p) => ground(...p)); prism(kerb, ft, ys.map((h) => h + .108), ys.map((h) => h - .075), 0x9e9b8f);
    if (!run) cnt.curbs++; run = !0; const dir = [-dz / mag, dx / mag]; if (parkingContains(lot.polygon, x + .7 * dir[0], z + .7 * dir[1])) dir[0] *= -1, dir[1] *= -1;
    spots.push([x + dir[0] * .8, z + dir[1] * .8]);
   }
  }
  const gOk = (x, z, r) => x < 374.5 && x > -315 && !roads.near([x, z], Math.max(1.1, r + .45)) && Math.hypot(x - l.entry.from[0], z - l.entry.from[1]) > 4.2 && res.every((a) => Math.hypot(a[0] - x, a[1] - z) > r + a[2] + .4) && ok({ x, z, w: 2 * r, d: 2 * r, yaw: 0 }, .25);
  const cands = spots.map((v, i) => [v, i]).sort((a, b) => Math.sin(a[1] * 34.176 + l.id) - Math.sin(b[1] * 34.176 + l.id)).map((v) => v[0]), big = l.id === 174 || l.id === 195;
  for (const [x, z] of cands) {
   if (cnt.lamps >= (big ? 2 : 1)) break; if (!gOk(x, z, .34)) continue;
   const ft = rect(x, z, .48, .48), ys = ft.map((p) => ground(...p)), top = Math.max(...ys) + .13;
   prism(land, ft, top, Math.min(...ys) - .08, 0x95958a); prism(land, circle(x, z, .075), top + 4.2, top, 0x59605e); prism(land, rect(x + .19, z, .54, .23), top + 4.24, top + 4.15, 0x38413f);
   addB({ x, z, w: .45, d: .45, yaw: 0 }); res.push([x, z, .35]); cnt.lamps++;
  }
  for (const [x, z] of cands) {
   if (cnt.plants >= (big ? 12 : 8)) break; if (!gOk(x, z, .59)) continue;
   const y = ground(x, z), t = cnt.plants % 4 === 0, st = t ? 1.33 : .11, r = t ? .66 : .49, cs = circle(x, z, r, 7), top = [x + .03, y + st + r * 1.75, z + .08], bs = [x, y + st - .14, z];
   if (t) prism(land, circle(x, z, .105, 7), y + st + .2, y - .15, 0x655b49);
   for (let j = 0; j < 7; j++) { const k = (j + 1) % 7, A = [cs[j][0], y + st + r * .54, cs[j][1]], B = [cs[k][0], y + st + r * .54, cs[k][1]]; land.face([A, B, top], t ? 0x496541 : 0x526842, 0, .86 + .14 * (j % 3)); land.face([A, B, bs], 0x354933); }
   res.push([x, z, r]); cnt.plants++;
  }
  car.finish(); kerb.finish(); land.finish(); stats.push(cnt);
 }
 return common.userData.officialParkingKit = stats, stats;
}
