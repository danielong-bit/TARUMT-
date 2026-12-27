import { POOL_PARKING_WALK } from "./pool-layout.mjs";
import { PI, TAU, S2, mid, geoCache, makeGeo, pixelTex, instancer } from "./pack-util.mjs";
export const POOL_PARKING_WALL = Object.freeze({ x: 52.2, z0: -102.7, z1: -80.9, w: .24, h: 1.28, bays: 10 });
function nearParkingSurface(T) {
 const { x, z0, z1 } = POOL_PARKING_WALL, minX = x - 10, maxX = x - .26, pos = [], col = [], idx = [], asp = new T.Color("#777771"), pnt = new T.Color("#c7ac54"), gut = new T.Color("#565b56"), midC = new T.Color("#aaaca2"), edg = new T.Color("#c2c1ad");
 const Q = (x0, za, x1, zb, y, c, f = 1) => { const k = pos.length / 3; for (const [u, v] of [[x0, za], [x0, zb], [x1, za], [x1, zb]]) pos.push(u, y, v), col.push(c.r * f, c.g * f, c.b * f); idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); };
 const nx = 15, nz = 32;
 for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) Q(minX + (maxX - minX) * i / nx, z0 + (z1 - z0) * j / nz, minX + (maxX - minX) * (i + 1) / nx, z0 + (z1 - z0) * (j + 1) / nz, .022, asp, .96 + .055 * Math.sin(i * 3.31 + j * 5.27));
 for (let j = 0; j < nz; j++) Q(maxX - .24, z0 + (z1 - z0) * j / nz, maxX, z0 + (z1 - z0) * (j + 1) / nz, .032, gut);
 const low = z0 + .77, high = z1 - .77, delta = (high - low) / 9;
 for (let j = 0; j <= 9; j++) { const z = low + j * delta; for (let i = 0; i < 7; i++) Q(maxX - 5.8 + i * .77, z - .034, maxX - 5.8 + (i + 1) * .77, z + .034, .048, pnt); }
 for (let j = 0; j < 30; j++) Q(maxX - 5.8, low + (high - low) * j / 30, maxX - 5.73, low + (high - low) * (j + 1) / 30, .048, pnt);
 const [walkX, portalZ] = POOL_PARKING_WALK[2], half = .66, west = walkX - half, east = walkX + half, north = portalZ - half, sec = Math.ceil((z1 - north) / .6);
 for (let j = 0; j < sec; j++) {
  const a = north + (z1 - north) * j / sec, b = north + (z1 - north) * (j + 1) / sec;
  for (let i = 0; i < 2; i++) Q(west + i * half, a, west + (i + 1) * half, b, .041, midC, .94 + .065 * Math.sin(i * 4.3 + j * 2.5));
  Q(west, a, west + .041, b, .049, edg); if (a >= portalZ + half) Q(east - .041, a, east, b, .049, edg);
 }
 const [pStart] = POOL_PARKING_WALK[3], sp = Math.ceil((pStart - east) / .6);
 for (let i = 0; i < sp; i++) {
  const a = east + (pStart - east) * i / sp, b = east + (pStart - east) * (i + 1) / sp;
  for (let j = 0; j < 2; j++) Q(a, north + j * half, b, north + (j + 1) * half, .041, midC, .94 + .065 * Math.sin(i * 4.3 + j * 2.5));
  Q(a, north, b, north + .041, .049, edg); Q(a, portalZ + half - .041, b, portalZ + half, .049, edg);
 }
 const m = new T.Mesh(makeGeo(T, { p: pos, c: col, idx, sphere: !1 }), new T.MeshStandardMaterial({ name: "Pool parking / bitumen and faded yellow bays", vertexColors: !0, roughness: .95 }));
 return m.name = "Campus / pool-side parking apron", m.userData.gradeSurface = m.receiveShadow = !0, m;
}
function addPoolPalms(T, a, panel, inst) {
 const pos = [], col = [], c1 = inst.col("#718c49"), c2 = inst.col("#3d6e42");
 for (const [x, z, h] of [[53.02, -88.8, 1.94], [53.04, -86.15, 2.12], [53.03, -83.55, 1.84]]) {
  panel(x, .05, z, .54, .1, .54, "#9b9a78"); panel(x, h / 2 + .08, z, .105, h, .105, "#877b5f");
  for (let k = 0; k < 9; k++) {
   const ang = k * TAU / 9 + z * .12, dx = Math.cos(ang), dz = Math.sin(ang), len = .58 + .12 * Math.sin(k * 2.2), ctr = (t) => [x + dx * t * len, h + .08 + .3 * Math.sin(t * PI) - .17 * t, z + dz * t * len];
   for (let i = 0; i < 6; i++) {
    const t = i / 6, u = (i + 1) / 6, A = ctr(t), B = ctr(u), wd = .13 * Math.sin(PI * (t + .067)) + .032, c = (i + k) % 3 ? c2 : c1;
    for (const s of S2) { const E = ctr(Math.min(1, u + .05)); E[0] += dz * wd * s + dx * .07; E[2] -= dx * wd * s - dz * .07; E[1] -= .08; pos.push(...A, ...B, ...E); col.push(c.r, c.g, c.b, c.r, c.g, c.b, c.r, c.g, c.b); }
   }
  }
  a.block(x, z, .54, .54, 0);
 }
 const m = new T.Mesh(makeGeo(T, { p: pos, c: col, sphere: !1 }), new T.MeshStandardMaterial({ name: "Pool parking / palm fronds", vertexColors: !0, side: T.DoubleSide, roughness: .85 }));
 m.name = "Campus / learner pool ornamental palms"; m.userData.gradeSurface = m.receiveShadow = !0; a.scene.add(m);
}
export function installPoolBoundary(T, a) {
 const { x, z0, z1, w, h, bays } = POOL_PARKING_WALL, dz = (z1 - z0) / bays, gc = geoCache(T), inst = instancer(T), parts = [], screens = [];
 const put = (b) => (px, py, pz, pw, ph, pd, c) => b.push([inst.compose(px, py, pz, pw, ph, pd), c]), panel = put(parts), scr = put(screens);
 for (let i = 0; i < bays; i++) { const z = z0 + (i + .5) * dz; panel(x, .015, z, w + .06, .63, dz + .026, "#53534b"); scr(x, .81, z, w, h - .36, dz - .17, i % 3 === 1 ? "#934e40" : "#9c5748"); panel(x, h + .015, z, w + .04, .09, dz - .17, "#c0ae9a"); }
 for (let i = 0; i <= bays; i++) { const z = z0 + i * dz; panel(x, .62, z, w + .09, 1.39, .18, "#ded5c1"); panel(x, 1.345, z, w + .14, .08, .24, "#ece3d2"); }
 const sx = 55.48, sz = -96.51, sd = 6.9;
 for (let i = 0; i < 3; i++) { const ht = .25 + .22 * i; panel(sx + .48 - .48 * i, ht / 2, sz, .48, ht, sd, "#bfc0b8"); panel(sx + .48 - .48 * i, ht + .014, sz, .48, .028, sd, "#dfded3"); }
 addPoolPalms(T, a, panel, inst);
 inst.emit(a.scene, gc.box, new T.MeshStandardMaterial({ name: "Pool parking / pale piers and concrete plinth", roughness: .88 }), parts, { name: "Campus / swimming pool parking divider" });
 const map = pixelTex(T, 192, 96, (i, j) => { const u = (Math.floor(j / 12) % 2 * 6 + i) % 12, v = j % 12, val = u === 0 || v === 0 ? 180 : Math.round(224 + 9 * Math.sin(i * 1.3 + j * 2.9)); return [val, val, val, ((u - 5.5) / 3.2) ** 2 + ((v - 5.5) / 3.2) ** 2 < 1 ? 0 : 255]; }, { repeat: !1, srgb: !0 });
 inst.emit(a.scene, gc.box, new T.MeshStandardMaterial({ name: "Pool parking / perforated fired clay", map, alphaTest: .42, roughness: .87 }), screens, { name: "Campus / swimming pool red ventilated screens", cast: !1 });
 const dir = a.sign?.("\u2190  SWIMMING POOL", x - w / 2 - .026, .86, z0 + 4.5 * dz, 1.74, .42, { yaw: -PI / 2, background: "#284a48", color: "#f1eadb", aspect: 1.74 / .42, subtitle: "VIA SPORTS COMPLEX \xB7 BLOCK UA" });
 if (dir) dir.name = "Campus / pool pedestrian directions", dir.userData.gradeAnchor = [x, z0 + 4.5 * dz];
 a.scene.add(nearParkingSurface(T)); a.block(x, mid(z0, z1), w + .14, z1 - z0 + .24, 0); a.block(sx, sz, 1.44, sd, 0); return {};
}
