import { RIMBA_TILE, rimbaApron } from "../rimba-footing.mjs";
import { radius } from "../motion.mjs";
import { arrivalKit } from "./arrival-kit.mjs";
import { materialPrng } from "../campus-materials.mjs";
import { PI, TAU, S2, mid, pixelTex, putAll } from "./pack-util.mjs";
const RIMBA_BOUNDS = Object.freeze([-119.22, 3.54, -106.58, 17.76]), RIMBA_TREE = Object.freeze([-116.62, 8.16]), RIMBA_SKYWELL = Object.freeze([-118.92, 5.64, -114.18, 10.68]);
const RIMBA_BANK = Object.freeze({ west: -114.2, east: -106.97, front: 8.41, rows: 7, tread: .51, rise: .312, breaks: Object.freeze([-113, -108.87]), stairWidth: .954 });
const bankRear = RIMBA_BANK.front - RIMBA_BANK.tread * RIMBA_BANK.rows, RIMBA_GALLERY = Object.freeze({ id: "rimba-gallery", north: 3.58, south: bankRear, level: RIMBA_TILE.level + RIMBA_BANK.rise * RIMBA_BANK.rows });
const RIMBA_ARRIVAL = Object.freeze({ x: -113.1, z: 15.25, yaw: 0, pitch: .045 }), RIMBA_ROOTS = Object.freeze([[1.29381, .01897], [-1.10952, .73148], [.79277, -.66124]]);
const FL = RIMBA_TILE.level, STEEL = 0x393f3b, DARK = 0x242926, WARM = 0xffdfa0, ANTH = 0x4a504d, W = -119.22, E = -106.58, N = 3.54, S = 17.76, R = -110.66, [ax, az] = RIMBA_TREE, [x0, z0, x1, z1] = RIMBA_SKYWELL;
const rise = (x) => x < R ? 4.43 + (x - W) * .135 : 4.43 + (R - W) * .135 - (x - R) * .222;
function finishPalette(T, lite) {
 const rng = materialPrng(1109863), sz = lite ? 64 : 128, M = (name, o = {}) => new T.MeshStandardMaterial({ name: "Rimba \xB7 " + name, side: T.DoubleSide, vertexColors: !0, roughness: .77, ...o });
 const tx = (title, fn) => pixelTex(T, sz, sz, (i, j) => Math.max(15, fn((i + .5) / sz, (j + .5) / sz, rng())), { name: "The Rimba / " + title, aniso: lite ? 2 : 4 });
 return {
  wall: M("paint and structural members", { map: tx("aged powder coat", (u, v, r) => 238 + 10 * (r - .5) - 13 * Math.sin(u * PI * 12 + 3 * v) * Math.cos(v * TAU) - 19 * v ** 15) }),
  tile: M("main floor", { map: tx("staggered limestone", (u, v, r) => { const d = Math.min(u, v, 1 - u, 1 - v); return 225 + r * 17 + 6 * Math.cos((v * .7 + u) * 27 + Math.sin(v * 18) * 2) - 57 * Number(d < .011) + 10 * Number(d > .011 && d < .02); }), roughness: .61 }),
  timber: M("warm seat boards", { map: tx("grooved timber", (u, v, r) => 210 + 15 * r + 19 * Math.sin(PI * (v * 34 + Math.cos(u * 5 + v * 2) * .94)) + 11 * Math.cos(v * 116 + Math.sin(u * 17)) - 58 * Number(v < .015 || v > .985)) }),
  grass: M("tier facing", { map: tx("short artificial lawn", (u, v, r) => 166 + r * 75 + 16 * Math.sin((v + u) * PI * 88) + 8 * Math.cos(u * 37 - v * 33)), roughness: .98 }),
  skylight: M("opal roof inserts", { color: 0xf0fafd, emissive: 0xb6d6d2, emissiveIntensity: .48, roughness: .5 }),
  lamp: M("present battens", { emissive: 0xffce77, emissiveIntensity: 2.08, roughness: .53 }), leaf: M("fictional sprouting vines", { roughness: .95 })
 };
}
function floorAndRing(k) {
 const { left, right, top, bottom } = RIMBA_TILE, span = right - left, l = bottom - top, pal = [0xb3aaa0, 0xb9b6a6, 0xd1c2ab, 0xa2a39c, 0x979894, 0xbfb9ae, 0xc8c1b6], u = span / 12, v = l / 23;
 k.a.highRelief && rimbaApron(k); k.box(mid(left, right), .061, mid(bottom, top), span, .046, l, 0x767973);
 for (let j = 0; j < 23; j++) for (let i = 0; i < 12; i++) {
  const x = left + (i + .5) * u, z = top + (j + .5) * v, tint = pal[Math.floor(k.rng() * pal.length)], sh = 1 - .2 * Math.max(0, 1 - Math.abs(x + 110.45) / 1.05) - .19 * Math.max(0, 1 - Math.abs(Math.hypot(x - ax, z - az) - 1.27) / .92), ed = .99 - .04 * (j % 5 / 4);
  k.top(x, z, u + 1e-4, v + 1e-4, tint, FL, "tile", [0, 0, 1, 1], [sh * .959, sh, sh * ed, sh * .94]);
 }
 for (const z of [N + .122, S - .156]) k.box(mid(left, right), .089, z, span, .014, .087, 0x9a9488);
 const p = (a, r, y) => [ax + r * Math.cos(a), y, az + r * Math.sin(a)], angs = RIMBA_ROOTS.map(([x, z]) => [Math.atan2(z, x), Math.hypot(x, z)]), near = (ag, r1, r2) => angs.some(([b, r]) => r > r1 - .095 && r < r2 + .095 && Math.abs(Math.atan2(Math.sin(b - ag), Math.cos(b - ag))) < .143), brd = [0x9f5937, 0xb26842, 0x905638, 0x995b40, 0xb57548, 0x95583c];
 for (let i = 0; i < 56; i++) {
  const a = i * TAU / 56 + .003, b = (i + 1) * TAU / 56 - .003, h = mid(a, b), col = brd[(i * 11 + 2) % 6];
  k.surface("wall", [p(a, .51, .111), p(b, .51, .111), p(b, .853, .111), p(a, .853, .111)], 0x594733);
  for (let j = 0; j < 3; j++) {
   const inn = .813 + j * .222, out = inn + .217; if (near(h, inn, out)) continue;
   k.surface("timber", [p(a, inn, .493), p(a, out, .493), p(b, out, .493), p(b, inn, .493)], col, [0, 0, 1, 1], [.77, .96, 1, .83]);
   const thr = (i2) => k.surface("timber", [p(i2, inn, .455), p(i2, out, .455), p(i2, out, .493), p(i2, inn, .493)], 0x6c4632);
   near(h - TAU / 56, inn, out) && thr(a); near(h + TAU / 56, inn, out) && thr(b);
   !j && k.surface("timber", [p(a, inn, .114), p(b, inn, .114), p(b, inn, .493), p(a, inn, .493)], 0x72503c);
   if (j === 2) { k.surface("timber", [p(a, out, .119), p(b, out, .119), p(b, out, .486), p(a, out, .486)], col, [0, 0, 1, 1], [.32, .52, .82, .79]); for (const [y, t, c] of [[.125, .067, DARK], [.463, .047, 0x704029]]) k.surface("wall", [p(a, out + .012, y), p(b, out + .012, y), p(b, out + .012, y + t), p(a, out + .012, y + t)], c); }
  }
 }
 for (let i = 0; i < 8; i++) { const a = i * TAU / 8, [x, , z] = p(a, 1.069, .12); k.block(x, z, 1.166, .798, "Rimba \xB7 fig ring", PI / 2 - a); }
}
function bankAndGallery(k) {
 const { west: w, east: e, front: a, rows, tread: d, rise: h, breaks: [l, r], stairWidth: sw } = RIMBA_BANK, n = bankRear, half = sw / 2, lift = k.a.highRelief ? RIMBA_TILE.lift : 0;
 /** @type {[number,number,boolean][]} */
 const spans = [[w, l - half, !1], [l - half, l + half, !0], [l + half, r - half, !1], [r - half, r + half, !0], [r + half, e, !1]];
 const cap = [0xdcccb2, 0xa89f8e, 0xc38e5f, 0x9c9282, 0xd4be96, 0xbf9768, 0xc9beaa];
 if (!k.a.support) k.block(mid(w, e), mid(a, n), e - w + .09, a - n + .11, "Rimba \xB7 solid bank (plan view)");
 else for (const [s0, s1, st] of spans) {
  const x = mid(s0, s1);
  if (!st) k.block(x, mid(a, n + .04), s1 - s0, a - n + .04, "Rimba \xB7 seating bay");
  else { const stop = a - radius - .002; k.a.block(x, mid(stop, n), s1 - s0, stop - n, 0, { maxY: lift + FL + h / 2 - .01 }); k.a.highRelief || k.a.support({ id: "rimba-sill-" + (x < R ? "west" : "east"), x, z: a + .2, w: sw, d: .4, y: FL, priority: 4 }); }
 }
 for (const [s0, s1, st] of spans) {
  const l2 = s1 - s0 - .005, x = mid(s0, s1), cnt = st ? rows * 2 : rows, dep = st ? d / 2 : d;
  for (let i = 0; i < cnt; i++) {
   const z = a - i * dep, y = FL + (i + 1) * (st ? h / 2 : h), c = st ? 0xa5a29b : cap[i];
   k.box(x, mid(FL, y - .043), z - dep / 2, l2, y - FL - .043, dep - .003, st ? 0x888981 : 0x506338); k.box(x, y - .027, z - dep / 2 + .014, l2, .055, dep + .03, c);
   if (st) { k.a.support?.({ id: "rimba-" + (x < R ? "west" : "east") + "-" + (i + 1), x, z: z - dep / 2, w: sw, d: dep, y: y + lift, stair: !0, priority: 6 }); k.box(x, y + .002, z - .017, l2 - .055, .007, .034, 0xede2bc); k.box(x, y - .06, z + .012, l2, .093, .008, 0x787b73); continue; }
   k.face("grass", x, y - .166, z + .006, l2, h - .053, 0x6ab342, 0, [0, 0, Math.ceil(l2 / .47), 1], [.78, .77, 1, .99]); k.box(x, y - .059, z + .034, l2, .029, .025, 0x474c36);
   const dv = Math.max(1, Math.floor(l2)); for (let j = 0; j < dv; j++) k.top(s0 + (j + .5) * l2 / dv, z - .217, l2 / dv - .008, .441, c, y + .006, i % 2 ? "tile" : "timber", [0, 0, 2, 1]);
   for (let sl = s0 + .78; sl + .075 < s1; sl += 2.51) k.box(sl, y - .178, z + .016, .149, .126, .021, 0x475244), k.box(sl, y - .178, z + .029, .119, .103, .007, 0xdcd8c9);
  }
 }
 for (const x of [w + .046, e - .046]) {
  for (let i = 0; i < 4; i++) k.box(x, FL + h * (i * 2 + 1) + .493, a - .146 - i * 1.05, .049, .995, .049, STEEL);
  for (const hg of [.664, 1.126]) { const end = [x, FL + hg + 2.04, a - 3.296]; k.beam([x, FL + hg + .17, a - .146], end, .054, STEEL, "box"); k.beam(end, [x, end[1], n], .054, STEEL, "box"); }
 }
 const { north, south, level: y, id } = RIMBA_GALLERY, cx = mid(w, e), cz = mid(south, north), wd = e - w, dp = south - north;
 k.a.support?.({ id, x: cx, z: cz, w: wd, d: dp, y: y + lift, priority: 7 }); k.box(cx, y - .083, cz, wd, .154, dp, 0x888c86); k.box(cx, y - .119, north + .052, wd, .143, .093, STEEL);
 for (let j = 0; j < 12; j++) for (const s of S2) k.top(w + (j + .5) * wd / 12, cz + s * dp / 4, wd / 12, dp / 2, [0xbdb9a8, 0xc7bdab, 0xc5baa8, 0xb1aa9a][(j * 3 + s + 1) % 4], y, "tile");
 const rail = (x12, z12, x2, z2, cnt) => {
  const dx = x2 - x12, dz = z2 - z12, rx = mid(x12, x2), rz = mid(z12, z2), bar = (hg, t, b, c) => k.box(rx, y + hg, rz + (dz ? b / 2 : 0), Math.abs(dx) + b, t, dz || b, c);
  bar(.112, .045, .043, 0xc4c7bb); bar(.966, .045, .05, 0xe4e3da); bar(1.023, .077, .099, 0x976139); bar(1.066, .012, .091, 0xc58e59);
  for (let i = 0; i <= cnt; i++) { if (dz && !i) continue; const mn = i % 8 === 0 || i === cnt; if (k.lite && !mn && i % 2) continue; const sz = mn ? .051 : .023; k.box(x12 + dx * i / cnt, y + (mn ? .49 : .54), z12 + dz * i / cnt, sz, mn ? .985 : .846, sz, mn ? 0xb9bdb5 : 0xefece0); }
  k.a.block(rx, rz, Math.abs(dx) + .1, Math.abs(dz) + .1, 0, { minY: y + lift - .16, maxY: y + lift + 1.08 });
 };
 rail(w + .05, north + .05, e - .05, north + .05, 48); for (const x of [w + .05, e - .05]) rail(x, north + .05, x, south, 8);
}
function roofAndAging(k) {
 const { box, surface, beam } = k, rows = [N, 4.39, z0, 6.82, 8.2, 9.45, z1, 11.56, 12.81, 14.19, 15.42, 16.52, S], strips = [W, x0, x1, -112.46, R, -108.63, E];
 const bar = (a, b, y, c = STEEL, d = .077, w = d) => beam([a[0], rise(a[0]) + y, a[1]], [b[0], rise(b[0]) + y, b[1]], d, c, "box", "wall", w);
 for (let j = 0; j < rows.length - 1; j++) {
  const z = rows[j], z2 = rows[j + 1]; for (let i = 0; i < strips.length - 1; i++) {
   const x = strips[i], x2 = strips[i + 1]; if (x === x0 && z >= z0 && z2 <= z1) continue;
   const opal = [1, 4, 7, 10].includes(j) && i !== 0 && i !== 4, q = (x3, z3) => [x3, rise(x3) + .091, z3];
   surface(opal ? "skylight" : "wall", [q(x, z), q(x, z2), q(x2, z2), q(x2, z)], opal ? 0xe5e8d9 : j % 2 ? 0xd8d6c9 : 0xd2cfc1, [0, 0, 1, 2], [.94, .93, 1, .88]);
   bar([x, z], [x2, z], -.023, STEEL, .101, .096);
   if (!k.lite) for (let k0 = 1; k0 < 5; k0++) bar([x, z + (z2 - z) * k0 / 5], [x2, z + (z2 - z) * k0 / 5], .058, opal ? 0xb5bfb8 : 0xadafa5, .024, .03);
  }
 }
 for (const z of [N, S]) for (const [x, u] of [[W, R], [R, E]]) {
  bar([x, z], [u, z], .089, ANTH, .116, .27); box(mid(u, x), 4.018, z, u - x, .125, .124, DARK); const cnt = x === W ? 12 : 6;
  for (let j = 0; j < cnt; j++) { const p = x + (u - x) * j / cnt, b = x + (u - x) * (j + 1) / cnt; beam([p, j % 2 ? rise(p) : 4.018, z], [b, j % 2 ? 4.018 : rise(b), z], .057, STEEL, "box"); }
 }
 for (const x of [W, x0, x1, R, E]) box(x, rise(x) - .064, mid(N, S), .124, .216, S - N + .126, STEEL);
 for (const x of [-117.54, -116.45, -115.32, -113.08, -111.83, -109.62, -108.481, -107.52]) for (const [a, b] of x > x0 && x < x1 ? [[N, z0], [z1, S]] : [[N, S]]) box(x, rise(x) - .092, mid(a, b), .073, .145, b - a, STEEL);
 for (const z of [z0, z1]) bar([x0, z], [x1, z], .093, ANTH, .136, .232);
 for (const x of [x0, x1]) box(x, rise(x) + .12, mid(z0, z1), .134, .21, z1 - z0, 0x77786b);
 for (const x of [W, E]) box(x, rise(x) + .037, mid(N, S), .193, .196, S - N + .252, 0x494f4a), box(x, rise(x) + .121, mid(N, S), .208, .031, S - N + .308, 0x93958b);
 const mastZ = bankRear + .156; box(R + .21, rise(R + .21) - .17, mid(mastZ, 4.462), .174, .145, mastZ - 4.462 + .1, STEEL);
 for (const [x, zs] of /** @type {[number,number[]][]} */ ([[W + .244, [4.462, 14.731, 17.314]], [R + .21, [mastZ, 16.356]], [E - .101, [4.462, 7.154, 10.615, 14.125, 17.314]]]))
  for (const z of zs) {
   const h = rise(x) - .06;
   putAll(box, [[x, h / 2 + .013, z, .15, h, .157, STEEL], [x, .221, z, .3, .274, .3, 0x7f7c70], [x, .388, z, .277, .062, .28, ANTH], [x, h - .114, z, .251, .154, .271, ANTH]]);
   k.block(x, z, .306, .306, "Rimba \xB7 roof mast");
   if (!k.lite) for (const dx of S2) for (const dz of S2) box(x + dx * .109, .43, z + dz * .108, .034, .037, .033, 0x9c9f96);
   beam([x, h - .918, z], [x, h - .121, z + .82 * (z > 12 ? -1 : 1)], .082, STEEL, "box");
  }
 for (const z of [7.154, 10.615, 14.125]) bar([R, z], [E, z], -.29, STEEL, .103, .123), bar([R, z], [E, z], -.129, STEEL, .082, .106);
 for (const z of [4.462, 17.314]) for (const [a, b] of [[W, R], [R, E]]) bar([a, z], [b, z], -.16, DARK, .127, .165);
 const bat = (a, b) => { bar(a, b, -.267, 0x4a4c44, .091, .099); const st = (c, s) => beam([a[0], rise(a[0]) - .329, a[1]], [b[0], rise(b[0]) - .329, b[1]], .057, c, "box", s, .065); k.inLayer("now", () => st(WARM, "lamp")); k.inLayer("after", () => st(0x7f7969, "wall")); };
 for (const [x, z, dx, dz] of [[-118.378, 4.468, 2.476, .865], [-117.324, 11.574, 2.156, 1.286], [-118.204, 14.562, 2.128, 1.14], [-114.053, 7.585, 2.362, 1.725], [-113.483, 11.174, 1.986, 1.338], [-113.686, 15.477, 2.463, 1.466], [-109.762, 5.464, 2.224, 2.444], [-109.371, 10.177, 1.316, 1.845], [-109.738, 14.01, 1.896, 1.766]]) {
  bat([x, z], [x + dx, z]); bat([x + dx, z], [x + dx, z + dz]); z > 11.51 && bat([x + dx, z], [x + dx, z - .74]);
 }
 for (const x of [W + .119, E - .178]) { const ph = rise(x) - .11; box(x, .07 + ph / 2, 4.451, .085, ph, .085, 0x858d89); for (const y of [.453, 1.649, 3.37]) box(x, y, 4.451, .109, .069, .103, 0xa5aaa4); }
 k.inLayer("after", () => {
  for (const [x, z] of [[x0, z1], [x1, z0], [x1, z1], [E, 6.27], [E, 14.07], [W, 12.26], [R, 17.71]]) {
   let p = [x, rise(x) - .027, z];
   for (let i = 0; i < (k.lite ? 5 : 11); i++) {
    const a = [x + .078 * Math.sin(i * .69), p[1] - (k.lite ? .191 : .098), z + .051 * Math.cos(i)]; beam(p, a, .015, 0x5c5038, "box");
    for (const s of S2) { const dx = s * (.06 + k.rng() * .115); surface("leaf", [a, [a[0] + dx * .8, a[1] + .017, a[2] + .03], [a[0] + dx, a[1] - .116, a[2] + .045], [a[0] + dx * .12, a[1] - .087, a[2] + .09]], k.rng() < .5 ? 0x537330 : 0x759140); }
    p = a;
   }
  }
  for (let j = 0; j < (k.lite ? 23 : 73); j++) {
   const a = TAU * k.rng(), d = 1.71 + 1.89 * k.rng(), x = Math.cos(a) * d + ax, z = Math.sin(a) * d + az; if (x < W + .1) continue;
   const s = .043 + k.rng() * .067; surface("leaf", [[x - s, .103, z], [x, .107, z - .038], [x + s, .11, z + .019], [x, .114, z + .047]], [0x8a6b36, 0x79783e, 0x867338][j % 3]);
  }
 });
}
function installRimba(T, a, { lite = a.lite ?? !1 } = {}) {
 const parents = [...new Set([a.scene, a.present, a.after].filter(Boolean))], start = parents.map((p) => p.children.length), k = arrivalKit(T, { ...a, lite }, finishPalette(T, lite), "rimba", [0, 0], 0, 26197124), bx = mid(R, E), bz = 10.615, bw = 3, bh = .78, by = 3.86;
 for (const dx of [-1.15, 1.15]) { const px = bx + dx, ch = rise(px) - .29, ty = by + bh / 2; k.box(px, mid(ch, ty), bz, .032, ch - ty, .032, STEEL); }
 a.sign?.("TAR UMT", bx, by, bz, bw, bh, { background: "#1b3556", color: "#f6f2e8", aspect: bw / bh, yaw: 0 });
 floorAndRing(k); bankAndGallery(k); roofAndAging(k);
 const site = k.finish(), cx = mid(W, E), cz = mid(N, S);
 parents.forEach((p, i) => { for (const o of p.children.slice(start[i])) { if (a.highRelief) o.position.y += RIMBA_TILE.lift; if (o.isLOD) { o.position.set(cx, o.position.y, cz); for (const c of o.children) c.position.set(-cx, 0, -cz); } } });
 return { site, zones: [{ id: "rimba", displayName: "The Rimba", status: "photo-exterior", bounds: [...RIMBA_BOUNDS] }] };
}
export { RIMBA_ARRIVAL, RIMBA_BANK, RIMBA_BOUNDS, RIMBA_GALLERY, RIMBA_ROOTS, RIMBA_SKYWELL, RIMBA_TREE, installRimba };
