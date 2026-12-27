import { campusProfile } from "../campus-height.mjs";
import { frame } from "./campus-road-geometry.mjs";
import { PI, S2, mid, geoCache, makeGeo, instancer } from "./pack-util.mjs";
export const SECONDARY_GATES = [
 { n: 4, route: "library-to-east", s: 531, name: "CECE", piers: [-5.65, 5.47], v: -1.28, booth: [7.56, -3.3, 2.55, 2.42], tone: 0x324854, cap: 0xb59c8a },
 { n: 5, route: "qr-north", s: 322, name: "HOSTEL", piers: [-2.6, 2.65], v: -.4, booth: [5.57, 2.5, 2.54, 2.63], tone: 0x3e4c59, cap: 0x9a6556 },
 { n: 6, route: "gate6-dropoff", s: 49.8, name: "TAR UMT", piers: [-4.14, 3.27], v: 1, booth: [-5.79, -.86, 2.18, 2.62], tone: 0x404d4a, cap: 0x737b73 }
];
export function frontageFrame(g, routes) {
 const q = routes.byId.get(g.route), p = q.at(g.s), d = q.dir(g.s), yaw = Math.atan2(d[0], d[1]); return { p, yaw, f: frame(p, yaw) };
}
const verges = {
 4: { ap: [4.1, 9.7, -5.2, .2], fence: [[-5.8, -2.02, -8.75, -2.35], [5.7, -1.64, 15, -1.64], [14, -1.64, 14, -7]], plant: [[10.2, -3.25], [11.8, -3.88], [13.25, -4.25], [12.9, -8.4, 1], [10.6, -9.7, 1], [10.2, -5.5], [11.6, -5.95], [12.9, -6.1]] },
 5: { ap: [1.1, 7.44, -1.55, 4.5], fence: [[2.8, -.52, 9.6, -.52], [9.6, -.52, 9.6, 10], [-2.74, -.7, -2.74, -5.45]], plant: [[8.15, 2.7], [8.27, 4.15], [8.46, 5.46], [7.32, 8.35, 1], [11.7, -2.85, 1], [-4.1, -.7], [-4.2, -2.3], [-4.3, -3.85], [-4.7, 7], [-6.4, 7.8], [-5.5, 9.6, 1], [9.5, -2.6]] },
 6: { ap: [-7.15, -2.5, -2.48, 2.9], fence: [[-4.35, 1.82, -8.8, 4.88], [-8.8, 4.88, -8.8, 9.25], [3.3, 2.1, 3.3, 6.1]], plant: [[-7.43, 3.38], [-7.96, 4.26], [-8.15, 6.2], [-9.5, 7.5, 1], [-6.48, 9.55, 1], [4.5, 2.9], [4.6, 4.3], [4.8, 5.8], [-6.7, -3.4], [-6.8, -4.8]] }
};
function ceceJunction(T, scene, f) {
 const p = [], idx = [], H = 2.8;
 const stripe = (x0, z0, x1, z1) => {
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), n = Math.ceil(len / .4);
  for (let i = 0; i <= n; i++) {
   const st = p.length / 3;
   for (const s of [-.054, .054]) { const [x, z] = f(x0 + dx * i / n - s * dz / len, z0 + dz * i / n + s * dx / len); p.push(x, campusProfile(x, z) + .089, z); }
   if (i) idx.push(st - 2, st - 1, st, st, st - 1, st + 1);
  }
 };
 for (const s of S2) {
  stripe(-H, s * H, H, s * H); stripe(s * H, -H, s * H, H);
  for (let i = -3; i <= 3; i++) { const o = i * H / 2, l = Math.max(-H, -H - o), r = Math.min(H, H - o); stripe(l, s * (l + o), r, s * (r + o)); }
 }
 const m = new T.Mesh(makeGeo(T, { p, idx, sphere: !1 }), new T.MeshStandardMaterial({ color: 0xeab308, roughness: .91, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
 m.name = "Pintu 4 / yellow box junction"; m.userData.leaveUnchanged = m.receiveShadow = !0; scene.add(m);
}
export function buildSecondaryGateFrontages(T, a, routes) {
 const gc = geoCache(T), inst = instancer(T), cube = gc.box, round = gc.cyl(8), leaf = gc.ico(.56, 1), oval = gc.cyl(64);
 const mSolid = new T.MeshStandardMaterial({ roughness: .81 }), mLeaf = new T.MeshStandardMaterial({ roughness: .94 });
 for (const g of SECONDARY_GATES) {
  const { f, yaw } = frontageFrame(g, routes), grade = (u, v) => campusProfile(...f(u, v)), batch = new Map(), cfg = verges[g.n], found = [], cece = g.n === 4;
  const part = (u, y, v, w, h, d, color, shape = cube, dyaw = 0, pitch = 0) => {
   const [x, z] = f(u, v); if (!batch.has(shape)) batch.set(shape, []);
   batch.get(shape).push([inst.compose(x, y, z, w, h, d, yaw + dyaw, pitch), color]);
  };
  const block = (u, v, w, d, ang = 0) => { const [x, z] = f(u, v); a.block?.(x, z, w, d, yaw + ang); };
  const footing = (u, v, w, d, top, color, id) => {
   const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => grade(u + sx * w / 2, v + sz * d / 2)), lo = Math.min(...cs) - .22, hi = Math.max(...cs) + top;
   return part(u, mid(hi, lo), v, w, hi - lo, d, color), found.push({ id, lo, hi, cornerY: cs }), hi;
  };
  const { tone } = g, cream = 0xd5cdb7, rail = 0x555e59, [lhs, rhs] = g.piers, m = mid(lhs, rhs), span = rhs - lhs;
  const pTop = cece ? grade(0, g.v) + 4.85 : Math.max(...g.piers.map((u) => grade(u, g.v))) + (g.n === 5 ? 3.18 : 4.72);
  for (const u of g.piers) {
   const base = footing(u, g.v, .64, .74, .29, 0x807f73, "portal"), head = cece ? pTop - .32 : pTop;
   part(u, mid(base, head), g.v, .51, head - base, .6, cream); part(u, base + .22, g.v, .53, .29, .62, tone); part(u, head - .2, g.v, .57, .27, .67, cece ? 0xcbd5e1 : g.cap); block(u, g.v, .64, .74);
  }
  if (!cece) part(m, pTop + .05, g.v, span + .77, .28, .78, tone), part(m, pTop + .306, g.v, span + 1.04, .1, 1.03, g.cap);
  for (const s of S2) {
   const cy = pTop + (cece ? -.24 : .15), w = Math.min(3.85, span - .46);
   part(m, cy, g.v + s * (cece ? 2.68 : .56), w, .69, .16, tone);
   const [x, z] = f(m, g.v + s * (cece ? 2.77 : .65)), sm = a.sign?.("PINTU " + g.n, x, cy, z, w - .1, .65, { background: "#30444b", color: "#f0ebd9", aspect: (w - .1) / .65, subtitle: g.n === 6 ? "TAR UMT" : "TAR UMT \xB7 " + g.name, yaw: yaw + (s < 0 ? PI : 0) });
   if (sm?.userData) sm.name = "Pintu " + g.n + " / enamel lettering", sm.userData.leaveUnchanged = !0, sm.receiveShadow = !1;
  }
  const [bu, bv, bw, bd] = g.booth, floor = footing(bu, bv, bw + .22, bd + .22, .135, 0x858376, "booth");
  if (cece) {
   const sh = (x, z, w, d, y) => { part(x, y - .165, z, w, .23, d, 0xf4f6f8, oval); part(x, y - .052, z, w + .08, .076, d + .08, 0xcbd5e1, oval); part(x, y - .016, z, w - .16, .032, d - .14, 0xf4f6f8, oval); };
   sh(m, g.v, 13.5, 5.2, pTop); sh(bu - .34, bv + .18, 5.1, 4.42, pTop - .16); part(m, pTop - .345, g.v, span + .24, .15, .46, 0xf4f6f8);
   for (const s of S2) part(m, pTop - .29, g.v + s * 1.64, 6.75, .038, .095, 0xcbd5e1), part(bu + s * .94, mid(floor + 2.28, pTop - .4), bv, .15, pTop - .4 - (floor + 2.28), .15, 0xcbd5e1);
   ceceJunction(T, a.scene, f);
  }
  part(bu, floor + .48, bv, bw, .96, bd, cream); part(bu, floor + 1, bv, bw + .13, .1, bd + .13, 0x796e5f); part(bu, floor + 1.55, bv, bw - .08, 1.1, bd - .08, 0x486263);
  for (const i of [-1, 0, 1]) for (const s of S2) { part(bu + i * (bw / 2 - .04), floor + 1.54, bv + s * (bd / 2 - .022), .07, 1.11, .073, tone); if (!i) part(bu + s * (bw / 2 - .022), floor + 1.54, bv, .073, 1.11, .073, tone); }
  part(bu, floor + 2.14, bv, bw + .18, .16, bd + .18, cream); part(bu, floor + 2.37, bv, bw + .66, .17, bd + .76, cece ? 0xcbd5e1 : g.cap, cube, 0, .067);
  part(bu, floor + .9, bv + bd / 2 + .065, bw * .67, .087, .15, 0x827d72); block(bu, bv, bw + .14, bd + .14);
  const pu = cece ? rhs - .35 : g.n === 5 ? rhs + .04 : lhs + .47, pv = g.v + .65, bar = footing(pu, pv, .39, .39, .09, 0x88877d, "actuator");
  part(pu, bar + .41, pv, .28, .82, .28, 0xc7a355); for (let j = 0; j < 9; j++) part(pu, bar + .84 + .27 * j, pv, .12, .271, .12, j % 2 ? 0xce5849 : 0xe0dccc); block(pu, pv, .39, .39);
  for (const [x0, z0, x1, z1] of cfg.fence) {
   const du = x1 - x0, dv = z1 - z0, ang = Math.atan2(du, dv), N = Math.ceil(Math.hypot(du, dv) / 1.9), len = Math.hypot(du, dv) / N;
   for (let j = 0; j < N; j++) {
    if (![0, .25, .5, .75, 1].every((t) => !routes.near(f(x0 + du * (j + t) / N, z0 + dv * (j + t) / N), .52))) continue;
    for (const t of [0, 1]) { const u = x0 + du * (j + t) / N, v = z0 + dv * (j + t) / N; part(u, grade(u, v) + .58, v, .08, 1.31, .08, tone); }
    for (let k = 1; k <= 7; k++) { const u = x0 + du * (j + k / 8) / N, v = z0 + dv * (j + k / 8) / N; part(u, grade(u, v) + .56, v, .029, 1.1, .029, rail); }
    const u = x0 + du * (j + .5) / N, v = z0 + dv * (j + .5) / N, h = grade(u, v), sl = (grade(x0 + du * (j + 1) / N, z0 + dv * (j + 1) / N) - grade(x0 + du * j / N, z0 + dv * j / N)) / len;
    for (const h0 of [.25, .9]) part(u, h + h0, v, .055, .053, len, rail, cube, ang, -Math.atan(sl)); block(u, v, .095, len, ang);
   }
  }
  for (const [u, v, tree] of cfg.plant) {
   if (routes.near(f(u, v), tree ? 1.48 : .95)) continue; const h = grade(u, v);
   if (tree) { part(u, h + 1.3, v, .21, 2.85, .21, 0x645342, round); block(u, v, .21, .21); for (const [x, y, z, k, t] of [[0, 3.55, 0, 2.95, 0x536c47], [.65, 3.15, .1, 2.25, 0x62784e], [-.55, 3.25, .35, 2.3, 0x4b6846], [0, 3.03, -.58, 2.25, 0x5b744c]]) part(u + x, h + y, v + z, k, k * .8, k, t, leaf); }
   else part(u, h + .33, v, 1.32, .94, 1.03, 0x62754f, leaf), block(u, v, .9, .65);
  }
  const [u0, u1, v0, v1] = cfg.ap, nx = Math.ceil((u1 - u0) / .42), nz = Math.ceil((v1 - v0) / .42), pos = [], col = [], idx = [], st = inst.col(g.n === 5 ? 0xaaa395 : 0x787a73);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
   const cs = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a2, b2]) => f(u0 + (u1 - u0) * a2 / nx, v0 + (v1 - v0) * b2 / nz));
   if (cs.some((q) => routes.near(q, .015))) continue; const b = pos.length / 3;
   for (const [x, z] of cs) pos.push(x, campusProfile(x, z) + .013, z), col.push(st.r, st.g, st.b); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const ap = new T.Mesh(makeGeo(T, { p: pos, c: col, idx, sphere: !1 }), new T.MeshStandardMaterial({ name: g.n === 5 ? "Gate forecourt / grade-matched paving" : "Gate forecourt / grade-matched asphalt", vertexColors: !0, roughness: .96 }));
  ap.name = "Pintu " + g.n + " / graded verge apron " + (g.n === 5 ? "paving" : "asphalt"); ap.userData.leaveUnchanged = ap.receiveShadow = !0; a.scene.add(ap);
  for (const [shape, items] of batch) {
   const om = inst.emit(a.scene, shape, shape === leaf ? mLeaf : mSolid, items, { name: "Pintu " + g.n + " / " + (shape === cube ? "metal" : shape === round ? "round" : shape === oval ? "oval canopy" : "leaf"), unchanged: !0, recv: shape === leaf });
   if (shape === cube && om) om.userData.frontageFoundations = found;
  }
 }
}
