import { PI, TAU, S2, mid, makeGeo, geoCache } from "./pack-util.mjs";
const floor = 4.21, ceil = 7.45, inner = -19.21, outer = -21.19, front = 3.6, turnD = 1.72, central = -.69;
const stone = "#b9b6aa", chalk = "#e7e3d8", metal = "#4d565c", alum = "#a6b2b4", steel = "#303134", rim = "#9da4a2", ivory = "#edece6";
const SC_TUTORIAL_VISIT = Object.freeze({ key: "sc-tutorial", site: "Casuarina Caf\xE9", detail: "Illustrative tutorial room", label: "SC \xB7 Tutorial example", supportId: "sc-tutorial-room", x: 267.956, z: -49.259, yaw: -PI / 2, pitch: .14 });
const withScTutorial = (nodes, field) => !field?.ids?.includes(SC_TUTORIAL_VISIT.supportId) || nodes.some((n) => n.key === SC_TUTORIAL_VISIT.key) ? nodes : Object.freeze([...nodes, SC_TUTORIAL_VISIT]);
const study = Object.freeze({ id: "sc-tutorial-room", displayName: "SC \xB7 Tutorial example", status: "map-only" });
const gallery = Object.freeze({ id: "sc-tutorial-way", displayName: "SC \xB7 Illustrative upper walk", status: "map-only" });
const scTutorialCaption = (id) => id === SC_TUTORIAL_VISIT.supportId ? study : id?.startsWith("sc-tutorial-") ? gallery : null;
const cafeLevel = (b, a) => {
 const block = (x, z, w, d, yaw = 0) => a.block(...b.point(x, z), w, d, yaw, { minY: -.15, maxY: floor - .04, gradeAnchor: b.point(0, 0) });
 return { ...b, block, wall: (x, y, z, w, h, d, hex, yaw = 0) => { b.put(x, y, z, w, h, d, hex, yaw); block(x, z, w, d, yaw); } };
};
function teachingFurniture(T, b, a, block) {
 const mu = "#e8a12f", or = "#e5842c", rd = "#b8343d", nv = "#304c77", cr = "#e4c3a0";
 const rows = [[or, mu, or, cr, mu, rd, nv, mu], [cr, nv, mu, or, mu, cr, mu, or], [mu, rd, cr, nv, "#afbcc7", cr, rd, mu], [cr, or, mu, or, mu, or, cr, nv]];
 const p = [], idx = [], ao = [], secs = [[.194, .384, .153, .002, .69], [.218, .421, .192, .003, .88], [.193, .444, .208, .005, 1], [.051, .433, .21, .018, .85], [-.125, .426, .201, .024, .7], [-.167, .446, .179, .022, .83], [-.18, .507, .172, .015, .72], [-.185, .587, .185, .023, .8], [-.202, .744, .219, .034, .93], [-.215, .818, .223, .035, .94], [-.216, .842, .201, .028, 1], [-.216, .856, .167, .021, 1]];
 const ns = a.lite ? 4 : 8;
 for (let i = 0; i < secs.length; i++) {
  const [x, y, w, k, f] = secs[i];
  for (let j = 0; j <= ns; j++) {
   const t = 2 * j / ns - 1, q = t * t, sh = f * (.96 + .04 * q);
   p.push(x + (i > 4 ? k * q : 0), y + (i > 0 && i < 6 ? k * q : 0) - (i > 8 ? .016 * q : 0), w * t); ao.push(sh, sh, sh);
   if (i > 0 && j > 0) { const h = i * (ns + 1) + j; idx.push(h - ns - 2, h - 1, h, h - ns - 2, h, h - ns - 1); }
  }
 }
 const shGeo = makeGeo(T, { p, c: ao, idx, box: true });
 const set = new T.InstancedMesh(shGeo, new T.MeshStandardMaterial({ name: "Tutorial / molded polypropylene", roughness: .58, metalness: 0, side: T.DoubleSide, vertexColors: true }), 32);
 const proto = geoCache(T).cyl(a.lite ? 4 : 6, .5, true), pos = [], norm = [], inks = [], tIdx = [];
 const dir = new T.Vector3(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), c = new T.Color(), q = new T.Quaternion(), tf = new T.Matrix4();
 const tube = (x, y, z, X, Y, Z, d = .026, ink = steel) => {
  const off = pos.length / 3, [u, w] = b.point(x, z), [v2, k] = b.point(X, Z); dir.set(v2 - u, Y - y, k - w);
  const len = dir.length(); q.setFromUnitVectors(up, dir.normalize()); c.set(ink);
  for (let j = 0; j < proto.attributes.position.count; j++) {
   v.fromBufferAttribute(proto.attributes.position, j); v.set(v.x * d, v.y * len, v.z * d).applyQuaternion(q);
   pos.push(v.x + mid(u, v2), v.y + floor + mid(y, Y), v.z + mid(w, k));
   v.fromBufferAttribute(proto.attributes.normal, j).applyQuaternion(q); norm.push(v.x, v.y, v.z); inks.push(c.r, c.g, c.b);
  }
  for (const n of proto.index.array) tIdx.push(off + n);
 };
 const put = (x, y, z, w, h, d, ink, r = 0, rx = 0, rz = 0) => b.put(x, floor + y, z, w, h, d, ink, r, rx, rz);
 let num = 0;
 for (let i = 0; i < 4; i++) for (const sd of S2) {
  const x = -12.3 - i * 1.225, u = x + .388, ctr = central + sd * 1.919; block(x + .16, ctr, .963, 2.328);
  for (const q0 of [-.577, .577]) {
   const z = ctr + q0; put(u, .722, z, .479, .069, 1.135, "#4f4d55"); put(u, .754, z, .478, .033, 1.13, (i + +(q0 > 0)) % 3 ? "#afb3bc" : "#bdc1c8");
   for (const f of S2) { const k = z + f * .498; tube(u - .17, .694, k, u - .232, .042, k, .031); tube(u + .164, .695, k, u + .23, .042, k, .031); tube(u - .232, .036, k, u + .23, .036, k, .034); }
   a.lite || tube(u + .169, .563, z - .513, u + .169, .563, z + .513, .03);
  }
  for (let j = 0; j < 4; j++) {
   const tn = rows[i][(sd > 0 ? 4 : 0) + j], z = ctr + (j - 1.5) * .577, seat = x + ((num * 73 + 17) % 11 - 5) * .0069;
   const yaw = num % 7 === 4 ? .082 : num % 5 === 0 ? -.039 : 0, [xx, k] = b.point(seat, z);
   tf.makeRotationY(yaw).setPosition(xx, floor, k); set.setMatrixAt(num, tf); set.setColorAt(num, c.set(tn));
   const cs = Math.cos(yaw), sn = Math.sin(yaw);
   for (const sg of S2) for (const r of S2) { const tx = .128 * sg, tz = .139 * r, bx = .217 * sg, bz = .174 * r; tube(seat + cs * tx + sn * tz, .424, z - sn * tx + cs * tz, seat + cs * bx + sn * bz, .014, z - sn * bx + cs * bz, .025); }
   if (!a.lite) {
    for (let m = -2; m <= 2; m++) { const o = .044 * m, q1 = .022 * (o / .18) ** 2; tube(seat - .184 + q1 + sn * o, .46, z + cs * o + sn * .184, seat - .198 + q1 + sn * o, .589, z + cs * o + sn * .198, .011, tn); }
    tube(seat - .156, .405, z - .156, seat - .156, .405, z + .156, .026);
   }
   num++;
  }
 }
 const fg = new T.BufferGeometry(); fg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); fg.setAttribute("normal", new T.Float32BufferAttribute(norm, 3)); fg.setAttribute("color", new T.Float32BufferAttribute(inks, 3)); fg.setIndex(tIdx); fg.computeBoundingBox(); fg.computeBoundingSphere();
 const fr = new T.Mesh(fg, new T.MeshStandardMaterial({ name: "Tutorial / frame", roughness: .62, metalness: .095, vertexColors: true }));
 fr.name = "Campus / tutorial joinery"; fr.receiveShadow = true; fr.userData.gradeAnchor = b.point(0, 0); a.scene.add(fr);
 set.name = "Campus / infill tutorial shells"; set.receiveShadow = true; set.castShadow = !a.lite; set.computeBoundingBox(); set.computeBoundingSphere(); a.scene.add(set);
 const rack = "#535658", dx = -9.866, dz = -3.477; block(dx, dz, .801, 1.765);
 for (const args of [[-8.867, 1.601, central, .075, 1.32, 4.763, rim], [-8.908, 1.603, central, .018, 1.255, 4.693, "#dedfdb"], [-8.974, .936, central, .174, .034, 4.706, rack], [-9.052, 3.008, central, .139, .104, 2.242, ivory], [-9.053, 1.943, central, .028, 2.086, 2.097, "#d5d8d9"], [-9.059, 1.934, central - 1.052, .033, 2.063, .022, steel], [-9.059, 1.934, central + 1.052, .033, 2.063, .022, steel], [-9.059, .898, central, .057, .044, 2.168, steel], [dx, .722, dz, .728, .07, 1.697, rack], [dx, .756, dz, .723, .031, 1.689, "#c7c8bf"], [dx, .347, dz - .781, .678, .682, .048, rim], [dx, .347, dz + .781, .678, .682, .048, rim], [dx - .296, .434, dz, .047, .498, 1.567, "#bebfb6"], [dx - .049, .924, dz, .486, .292, .796, "#ad7356"], [dx, 1.093, dz, .55, .055, .833, "#95553c"], [dx, 1.135, dz, .203, .027, .271, steel], [dx, 1.198, dz, .056, .181, .06, rack], [dx, 1.366, dz, .047, .301, .505, steel, 0, 0, .056], [dx + .031, 1.366, dz, .013, .274, .474, "#20252a", 0, 0, .056], [dx + .129, .805, dz + .618, .184, .033, .358, steel], [-12.79, 2.904, central, .045, .563, .052, rack], [-12.79, 2.58, central, .319, .166, .439, "#737780"], [-12.622, 2.579, central - .093, .038, .086, .101, "#2a2e34"], [-13.282, 2.841, -4.458, 1.617, .243, .48, ivory], [-13.282, 2.777, -4.205, 1.431, .087, .028, rack]]) put(...args);
 for (const j of [0, 1, 2]) put(-9.001, .968, central + 1.48 + j * .169, .024, .026, .135, [nv, steel, rd][j]);
 for (const k of S2) put(-8.964, 2.932, central + k * 1.515, .254, .137, .224, steel), put(-9.095, 2.937, central + k * 1.515, .016, .072, .095, rack);
 for (let i = 1; i < 15; i++) put(-17.86 + i * .6, 3.183, central, .016, .018, 8.02, rim);
 for (let i = 1; i < 14; i++) put(-13.317, 3.183, -4.82 + i * .6, 8.9, .019, .014, rim);
 for (const x of [-11.291, -15.532]) put(x, 3.101, central, .236, .195, 7.972, "#dcd8ce");
 for (const x of [-10.31, -13.31, -16.31]) for (const z of [-3.33, central, 1.96]) {
  put(x, 3.14, z, .561, .093, 1.045, rim); put(x, 3.086, z, .521, .021, 1.017, "#f2efe6");
  if (!a.lite) for (let j = -4; j <= 4; j++) put(x, 3.059, z + j * .103, .521, .037, .012, rim);
 }
 if (!a.lite) for (let i = -2; i <= 2; i++) put(-12.79, 2.489, central + i * .072, .234, .022, .043, rack);
 for (const [x, z] of [[-11.291, -.69], [-15.532, -2.44], [-15.532, 1.17]]) {
  b.cylinder(x, floor + 2.844, z, .036, .357, .036, ivory); b.cylinder(x, floor + 2.657, z, .202, .142, .202, ivory);
  for (let j = 0; j < 3; j++) { const r = j * TAU / 3 + .25; put(x + .35 * Math.cos(r), 2.684, z - .35 * Math.sin(r), .591, .029, .116, "#dfddd3", r, .12); }
 }
 if (!a.lite) for (let j = 0; j < 13; j++) put(-13.971 + j * .111, 2.777, -4.183, .016, .094, .019, rim);
}
function scTutorial(T, b, a) {
 const ga = b.point(0, 0), sup = (id, u, v, w, d, y) => { const [x, z] = b.point(u, v); a.support({ id: "sc-tutorial-" + id, x, z, w, d, y, priority: 24 + y, gradeAnchor: ga }); };
 const blk = (x, z, w, d, minY = 4.04, maxY = 7.454) => a.block(...b.point(x, z), w, d, 0, { minY, maxY, gradeAnchor: ga });
 const rs = (floor - .075) / 24, hf = .075 + 12 * rs, pt = front / 12, ws = -22.18, sm = -20.2, ea = -18.22, sp = 1.98;
 const lnd = (id, x0, x1, z0, z1, y, d) => { const x = mid(x0, x1), z = mid(z0, z1), w = x1 - x0, dp = z1 - z0; b.put(x, y - d / 2, z, w, d, dp, stone); sup(id, x, z, w, dp, y); };
 lnd("toe", ws, sm, front, 5.46, .075, .15); lnd("turn", ws, ea, -turnD, 0, hf, .177); lnd("bridge", sm, -18.18, front, 5.31, floor, .23);
 b.put(-18.2, 3.986, 1.8, .045, .22, 3.6, stone); blk(outer, front / 2, sp, front, -.12, .075);
 for (let i = 0; i < 24; i++) {
  const up = i >= 12, x = up ? inner : outer, z = (up ? i - 11.5 : 11.5 - i) * pt, y = .075 + (i + 1) * rs, h = up ? .205 : y + .052;
  b.put(x, y - h * .5, z, sp, h, pt, stone); b.put(x, y + .003, z + (up ? -1 : 1) * (pt * .5 - .031), 1.846, .006, .049, "#6d7270"); sup("step-" + (i + 1), x, z, sp, pt, y);
 }
 b.put(inner, mid(hf, floor) - .109, front / 2, sp - .04, .166, Math.hypot(front, floor - hf), stone, 0, -Math.atan2(floor - hf, front));
 const gd = (x0, z0, y0, x1, z1, y1, minY) => {
  const dx = x1 - x0, dz = z1 - z0, ln = Math.hypot(dx, dz), at = (t, h) => [x0 + t * dx, y0 + t * (y1 - y0) + h, z0 + t * dz];
  for (const ht of [.33, .647, .96]) b.beam(at(0, ht), at(1, ht), ht === .96 ? .061 : .033, alum);
  for (let j = 0, ps = Math.ceil(ln / .91); j <= ps; j++) b.beam(at(j / ps, -.09), at(j / ps, .961), .041, metal);
  blk(mid(x0, x1), mid(z0, z1), Math.abs(dx) + .055, Math.abs(dz) + .055, minY, Math.max(y0, y1) + .98);
 };
 for (const x of [ws + .048, sm - .047]) gd(x, front, .165, x, 0, hf + .09, -.1);
 for (const x of [sm + .047, ea - .048]) gd(x, 0, hf + .09, x, front, floor + .09, hf - .156);
 for (const x of [ws + .048, ea - .048]) gd(x, -turnD + .042, hf + .09, x, 0, hf + .09, hf - .155);
 gd(ws + .048, -turnD + .042, hf + .09, ea - .048, -turnD + .042, hf + .09, hf - .155);
 gd(sm + .047, front, floor + .09, sm + .047, 5.266, floor + .09, 3.87); gd(sm + .047, 5.266, floor + .09, -17.912, 5.266, floor + .09, 3.87);
 blk(sm, front * .5, .12, front, -.1, floor + 1.06);
 for (const [x, z, h] of [[sm + .055, 5.21, floor - .21], [ws + .11, -1.59, hf - .17], [ea - .11, -1.59, hf - .17]]) b.put(x, h * .5 - .024, z, .183, h + .048, .183, stone), blk(x, z, .183, .183, -.1, h);
 for (const x of [ws + .06, sm - .06]) b.put(x, 1.476, 3.736, .062, 2.917, .062, metal), blk(x, 3.736, .062, .062, -.1, 3);
 b.put(outer, 2.733, 3.736, 1.928, .508, .08, metal); b.word("TUTORIAL ROOM    \u2191|Illustrative", outer, 2.733, 3.78, 1.91, .486, "#2b5255", "#f6f4e8", 0, "faculty");
 sup("gallery", -.16, 4.375, 36.04, 1.87, floor); sup("room", -13.33, -.69, 9.06, 8.26, floor); blk(0, 5.34, 35.87, .246, 4.02, 5.22);
 for (let i = -4; i <= 4; i++) i && blk(i * 4.4, 5.23, .43, .53);
 blk(4.53, -.69, 26.66, 8.26); blk(17.819, 4.4, .071, 1.982, 4, 5.28); b.put(17.819, 4.716, 4.4, .071, 1.026, 1.982, "#96897b"); b.put(17.819, 5.229, 4.4, .13, .075, 1.982, chalk);
 const west = -17.86, east = -8.8, north = -4.82, south = 3.44, rW = east - west, rD = south - north, cx = mid(west, east), cz = mid(north, south), tp = ceil - floor;
 b.put(cx, ceil - .025, cz, rW, .05, rD, chalk); b.put(west + .069, floor + tp / 2, cz, .138, tp, rD, chalk); blk(west + .069, cz, .138, rD);
 const dX = -10.028, dW = 1.414;
 blk(cx, north + .074, rW, .148); blk(mid(west, dX - dW / 2), south - .074, dX - dW / 2 - west, .148); blk(mid(east, dX + dW / 2), south - .074, east - dX - dW / 2, .148);
 const rose = "#d6bec0", grey = "#ada9a0";
 for (const sd of S2) {
  const z = sd === 1 ? south - .074 : north + .074, end = sd === 1 ? dX - dW / 2 : east, x = mid(west, end), w = end - west, n = sd === 1 ? 7 : 10, un = (w - .3) / n;
  b.put(x, 4.737, z, w, 1.054, .148, chalk); b.put(x, 7.226, z, w, .448, .148, chalk); b.put(x, 4.701, z - sd * .079, w, .978, .025, rose);
  b.put(x, 4.268, z - sd * .096, w, .116, .035, grey); b.put(x, 5.244, z, w, .062, .312, alum);
  for (const eg of [west + .075, end - .075]) b.put(eg, 6.133, z, .15, 1.744, .148, chalk);
  for (let i = 0; i < n; i++) {
   const u = west + .15 + (i + .5) * un; b.put(u - un / 2, 6.122, z, .048, 1.803, .102, alum); b.put(u, 6.694, z, un, .048, .106, alum); b.put(u, 6.874, z, un - .04, .311, .055, "#bec5c6");
   if (sd === 1 || ![1, 4, 8].includes(i)) b.put(u, 5.963, z, un - .04, 1.406, .049, i % 2 ? "#bec2c1" : "#c1c4c1");
   else { for (const s of S2) b.put(u + s * (un / 2 - .056), 5.968, z, .032, 1.42, .111, metal); b.put(u, 5.315, z, un - .081, .059, .104, metal); }
  }
 }
 const jb = east - dX - dW / 2;
 b.put(east - jb / 2, 5.83, south - .074, jb, tp, .148, chalk); b.put(dX, 6.965, south - .074, dW, .97, .148, chalk);
 b.put(dX, 6.625, south - .064, dW - .091, .248, .035, "#acbcbc"); b.put(dX, 6.465, south - .066, dW, .062, .228, metal);
 for (const s of S2) b.put(dX + s * dW / 2, 5.386, south - .067, .078, 2.352, .219, metal);
 b.put(dX, 4.215, 3.374, dW, .01, .196, alum); b.put(dX + .664, 5.326, 2.694, .063, 2.221, 1.25, "#98705b"); b.put(dX + .598, 5.235, 2.174, .112, .063, .15, alum); blk(dX + .657, 2.694, .088, 1.25);
 b.word("TUTORIAL ROOM|Representative", dX, 7.045, 3.456, 1.371, .397, "#2a5054", "#f5efe1", 0, "faculty");
 for (const k of S2) { const x = k > 0 ? east - .017 : west + .156; b.put(x, 4.711, cz, .029, 1, rD - .31, rose); b.put(x - k * .014, 4.278, cz, .034, .129, rD - .31, grey); }
 for (let i = 1; i < 15; i++) b.put(west + i * .6, floor + .0017, cz, .007, .0034, rD - .245, "#999890");
 for (let i = 1; i < 14; i++) b.put(cx, floor + .0017, north + i * .6, rW - .22, .0034, .007, "#999890");
 teachingFurniture(T, b, a, blk);
}
export { SC_TUTORIAL_VISIT, cafeLevel, scTutorial, scTutorialCaption, withScTutorial };
