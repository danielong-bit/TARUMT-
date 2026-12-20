import { RIMBA_TILE, rimbaApron } from "../rimba-footing.mjs";
import { radius } from "../motion.mjs";
import { arrivalKit } from "./arrival-kit.mjs";
import { materialPrng } from "../campus-materials.mjs";
const RIMBA_BOUNDS = Object.freeze([-119.22, 3.54, -106.58, 17.76]), RIMBA_TREE = Object.freeze([-116.62, 8.16]), RIMBA_SKYWELL = Object.freeze([-118.92, 5.64, -114.18, 10.68]), RIMBA_BANK = Object.freeze({
 west: -114.2, east: -106.97, front: 8.41, rows: 7, tread: 0.51, rise: 0.312, breaks: Object.freeze([-113, -108.87]), stairWidth: 0.954
}), bankRear = RIMBA_BANK.front - RIMBA_BANK.tread * RIMBA_BANK.rows, RIMBA_GALLERY = Object.freeze({
 id: "rimba-gallery", north: 3.58, south: bankRear, level: RIMBA_TILE.level + RIMBA_BANK.rise * RIMBA_BANK.rows
}), RIMBA_ARRIVAL = Object.freeze({ x: -113.1, z: 15.25, yaw: 0, pitch: 0.045 }), RIMBA_ROOTS = Object.freeze([[1.29381, 0.01897], [-1.10952, 0.73148], [0.79277, -0.66124]]), PI = Math.PI, TAU = 2 * PI, FL = RIMBA_TILE.level, STEEL = 3751739, DARK = 2369830, FOG = 15065558, WHITE = 15985628, SILVER = 11187372, WARM = 16768928, ANTHRACITE = 4870221, W = -119.22, E = -106.58, N = 3.54, S = 17.76, R = -110.66, [ax, az] = RIMBA_TREE, [x0, z0, x1, z1] = RIMBA_SKYWELL, rise = (x) => x < R ? 4.43 + (x - W) * 0.135 : 4.43 + (R - W) * 0.135 - (x - R) * 0.222;
function finishPalette(T, lite) {
 const rng = materialPrng(1109863), make = (name, opt = {}) => new T.MeshStandardMaterial({ name: "Rimba \xB7 " + name, side: T.DoubleSide, vertexColors: !0, roughness: 0.77, ...opt }), size = lite ? 64 : 128;
 function texture(title, pixel) {
  const data = new Uint8Array(size * size * 4); for (let j = 0, k = 0; j < size; j++) for (let i = 0; i < size; i++) {
   const col = pixel((i + 0.5) / size, (j + 0.5) / size, rng()); data[k++] = data[k++] = data[k++] = Math.round(Math.max(15, Math.min(255, col))), data[k++] = 255;
  }
  const t = new T.DataTexture(data, size, size, T.RGBAFormat);
  return t.name = "The Rimba / " + title, t.wrapS = t.wrapT = T.RepeatWrapping, t.magFilter = T.LinearFilter, t.minFilter = T.LinearMipmapLinearFilter, t.generateMipmaps = !0, t.anisotropy = lite ? 2 : 4, t.needsUpdate = !0, t;
 }
 const cast = texture("aged powder coat", (u, v, r) => 238 + 10 * (r - 0.5) - 13 * Math.sin(u * PI * 12 + 3 * v) * Math.cos(v * TAU) - 19 * v ** 15), porcelain = texture("staggered limestone", (u, v, r) => {
  const d = Math.min(u, v, 1 - u, 1 - v); return 225 + r * 17 + 6 * Math.cos((v * 0.7 + u) * 27 + Math.sin(v * 18) * 2) - 57 * (d < 0.011) + 10 * (d > 0.011 && d < 0.02);
 }), wood = texture("grooved timber", (u, v, r) => 210 + 15 * r + 19 * Math.sin(PI * (v * 34 + Math.cos(u * 5 + v * 2) * 0.94)) + 11 * Math.cos(v * 116 + Math.sin(u * 17)) - 58 * (v < 0.015 || v > 0.985)), turf = texture("short artificial lawn", (u, v, r) => 166 + r * 75 + 16 * Math.sin((v + u) * PI * 88) + 8 * Math.cos(u * 37 - v * 33));
 return {
  wall: make("paint and structural members", { map: cast }), tile: make("main floor", { map: porcelain, roughness: 0.61 }), timber: make("warm seat boards", { map: wood }),
  grass: make("tier facing", { map: turf, roughness: 0.98 }), skylight: make("opal roof inserts", { color: 15792893, emissive: 11982546, emissiveIntensity: 0.48, roughness: 0.5 }),
  lamp: make("present battens", { emissive: 16764535, emissiveIntensity: 2.08, roughness: 0.53 }), leaf: make("fictional sprouting vines", { roughness: 0.95 })
 };
}
function floor(k) {
 const { left, right, top, bottom } = RIMBA_TILE; k.a.highRelief && rimbaApron(k);
 const span = right - left, l = bottom - top, palette = [11774624, 12170918, 13746859, 10658716, 9934996, 12564910, 13156790];
 k.box((left + right) / 2, 0.061, (bottom + top) / 2, span, 0.046, l, 7764339); const u = span / 12, v = l / 23; for (let j = 0; j < 23; j++) for (let i = 0; i < 12; i++) {
  const x = left + (i + 0.5) * u, z = top + (j + 0.5) * v, tint = palette[Math.floor(k.rng() * palette.length)], shadow = 1 - 0.2 * Math.max(0, 1 - Math.abs(x + 110.45) / 1.05) - 0.19 * Math.max(0, 1 - Math.abs(Math.hypot(x - ax, z - az) - 1.27) / 0.92), edge = 0.99 - 0.04 * (j % 5 / 4);
  k.top(x, z, u + 1e-4, v + 1e-4, tint, FL, "tile", [0, 0, 1, 1], [shadow * 0.959, shadow, shadow * edge, shadow * 0.94]);
 }
 for (const z of [N + 0.122, S - 0.156]) k.box((left + right) / 2, 0.089, z, span, 0.014, 0.087, 10130568);
}
function ring(k) {
 const p = (a, r, y) => [ax + r * Math.cos(a), y, az + r * Math.sin(a)], angles = RIMBA_ROOTS.map(([x, z]) => [Math.atan2(z, x), Math.hypot(x, z)]), near = (angle, r1, r2) => angles.some(([b, r]) => r > r1 - 0.095 && r < r2 + 0.095 && Math.abs(Math.atan2(Math.sin(b - angle), Math.cos(b - angle))) < 0.143), board = [10443063, 11692098, 9459256, 10050368, 11892040, 9787452];
 for (let i = 0; i < 56; i++) {
  const a = i * TAU / 56 + 3e-3, b = (i + 1) * TAU / 56 - 3e-3, h = (a + b) / 2, col = board[(i * 11 + 2) % board.length];
  k.surface("wall", [p(a, 0.51, 0.111), p(b, 0.51, 0.111), p(b, 0.853, 0.111), p(a, 0.853, 0.111)], 5850931); for (let j = 0; j < 3; j++) {
   const inner = 0.813 + j * 0.222, outer = inner + 0.217; if (near(h, inner, outer)) continue;
   k.surface("timber", [p(a, inner, 0.493), p(a, outer, 0.493), p(b, outer, 0.493), p(b, inner, 0.493)], col, [0, 0, 1, 1], [0.77, 0.96, 1, 0.83]);
   const threshold = (i2) => k.surface("timber", [p(i2, inner, 0.455), p(i2, outer, 0.455), p(i2, outer, 0.493), p(i2, inner, 0.493)], 7095858);
   if (near(h - TAU / 56, inner, outer) && threshold(a), near(h + TAU / 56, inner, outer) && threshold(b), j === 0 && k.surface("timber", [p(a, inner, 0.114), p(b, inner, 0.114), p(b, inner, 0.493), p(a, inner, 0.493)], 7491644), j === 2) {
    k.surface("timber", [p(a, outer, 0.119), p(b, outer, 0.119), p(b, outer, 0.486), p(a, outer, 0.486)], col, [0, 0, 1, 1], [0.32, 0.52, 0.82, 0.79]);
    for (const [y, t, c] of [[0.125, 0.067, DARK], [0.463, 0.047, 7356457]])
     k.surface("wall", [p(a, outer + 0.012, y), p(b, outer + 0.012, y), p(b, outer + 0.012, y + t), p(a, outer + 0.012, y + t)], c);
   }
  }
 }
 for (let i = 0; i < 8; i++) { const a = i * TAU / 8, [x, , z] = p(a, 1.069, 0.12); k.block(x, z, 1.166, 0.798, "Rimba \xB7 fig ring", PI / 2 - a); }
}
function gallery(k, lift) {
 const { west: w, east: e } = RIMBA_BANK, { north, south, level: y, id } = RIMBA_GALLERY, cx = (w + e) / 2, cz = (south + north) / 2, width = e - w, depth = south - north;
 k.a.support?.({ id, x: cx, z: cz, w: width, d: depth, y: y + lift, priority: 7 }), k.box(cx, y - 0.083, cz, width, 0.154, depth, 8948870), k.box(cx, y - 0.119, north + 0.052, width, 0.143, 0.093, STEEL);
 const cols = 12; for (let j = 0; j < cols; j++) for (const s of [-1, 1])
  k.top( w + (j + 0.5) * width / cols, cz + s * depth / 4, width / cols, depth / 2, [12433832, 13090219, 12958376, 11643546][(j * 3 + s + 1) % 4], y, "tile" );
 function rail(x12, z12, x2, z2, count) {
  const dx = x2 - x12, dz = z2 - z12, x = (x12 + x2) / 2, z = (z12 + z2) / 2, bar = (h, t, b, c) => k.box(x, y + h, z + (dz ? b / 2 : 0), Math.abs(dx) + b, t, dz || b, c);
  bar(0.112, 0.045, 0.043, 12896187), bar(0.966, 0.045, 0.05, 15000538), bar(1.023, 0.077, 0.099, 9920825), bar(1.066, 0.012, 0.091, 12947033); for (let i = 0; i <= count; i++) {
   if (dz && i === 0) continue; const main = i % 8 === 0 || i === count; if (k.lite && !main && i % 2) continue; const size = main ? 0.051 : 0.023;
   k.box(x12 + dx * i / count, y + (main ? 0.49 : 0.54), z12 + dz * i / count, size, main ? 0.985 : 0.846, size, main ? 12172725 : 15723744);
  }
  k.a.block(x, z, Math.abs(dx) + 0.1, Math.abs(dz) + 0.1, 0, { minY: y + lift - 0.16, maxY: y + lift + 1.08 });
 }
 const left = w + 0.05, right = e - 0.05, end = north + 0.05; rail(left, end, right, end, 48); for (const x of [left, right]) rail(x, end, x, south, 8);
}
function bank(k) {
 const { west: w, east: e, front: a, rows, tread: d, rise: h, breaks: [l, r], stairWidth } = RIMBA_BANK, n = bankRear, half = stairWidth / 2, lift = k.a.highRelief ? RIMBA_TILE.lift : 0, spans = [[w, l - half, !1], [l - half, l + half, !0], [l + half, r - half, !1], [r - half, r + half, !0], [r + half, e, !1]];
 if (!k.a.support) k.block((w + e) / 2, (a + n) / 2, e - w + 0.09, a - n + 0.11, "Rimba \xB7 solid bank (plan view)");
 else for (const [start, end, stair] of spans) {
  const x = (start + end) / 2; if (!stair) { k.block(x, (a + n + 0.04) / 2, end - start, a - n + 0.04, "Rimba \xB7 seating bay"); continue; }
  const stop = a - radius - 2e-3; k.a.block(x, (stop + n) / 2, end - start, stop - n, 0, { maxY: lift + FL + h / 2 - 0.01 }), k.a.highRelief || k.a.support({
   id: "rimba-sill-" + (x < R ? "west" : "east"), x, z: a + 0.2, w: stairWidth, d: 0.4, y: FL, priority: 4
  });
 }
 const cap = [14470322, 11050894, 12815967, 10261122, 13942422, 12556136, 13221546]; for (const [start, end, stair] of spans) {
  const l2 = end - start - 5e-3, x = (end + start) / 2, count = stair ? rows * 2 : rows, depth = stair ? d / 2 : d; for (let i = 0; i < count; i++) {
   const z = a - i * depth, y = FL + (i + 1) * (stair ? h / 2 : h), c = stair ? 10855067 : cap[i];
   if (k.box(x, (FL + y - 0.043) / 2, z - depth / 2, l2, y - FL - 0.043, depth - 3e-3, stair ? 8948097 : 5268280), k.box(x, y - 0.027, z - depth / 2 + 0.014, l2, 0.055, depth + 0.03, c), stair) {
    k.a.support?.({
     id: "rimba-" + (x < R ? "west" : "east") + "-" + (i + 1), x, z: z - depth / 2, w: stairWidth, d: depth, y: y + lift, stair: !0, priority: 6
    }), k.box(x, y + 2e-3, z - 0.017, l2 - 0.055, 7e-3, 0.034, 15590076), k.box(x, y - 0.06, z + 0.012, l2, 0.093, 8e-3, 7895923); continue;
   }
   k.face("grass", x, y - 0.166, z + 6e-3, l2, h - 0.053, 6992706, 0, [0, 0, Math.ceil(l2 / 0.47), 1], [0.78, 0.77, 1, 0.99]), k.box(x, y - 0.059, z + 0.034, l2, 0.029, 0.025, 4672566);
   const divisions = Math.max(1, Math.floor(l2)); for (let j = 0; j < divisions; j++) {
    const offset = (j + 0.5) * l2 / divisions; k.top(start + offset, z - 0.217, l2 / divisions - 8e-3, 0.441, c, y + 6e-3, i % 2 ? "tile" : "timber", [0, 0, 2, 1]);
   }
   for (let slot = start + 0.78; slot + 0.075 < end; slot += 2.51)
    k.box(slot, y - 0.178, z + 0.016, 0.149, 0.126, 0.021, 4674116), k.box(slot, y - 0.178, z + 0.029, 0.119, 0.103, 7e-3, 14473417);
  }
 }
 for (const x of [w + 0.046, e - 0.046]) {
  for (let i = 0; i < 4; i++) { const z = a - 0.146 - i * 1.05, y = FL + h * (i * 2 + 1); k.box(x, y + 0.493, z, 0.049, 0.995, 0.049, STEEL); }
  for (const hgt of [0.664, 1.126]) {
   const end = [x, FL + hgt + 2.04, a - 3.296]; k.beam([x, FL + hgt + 0.17, a - 0.146], end, 0.054, STEEL, "box"), k.beam(end, [x, end[1], n], 0.054, STEEL, "box");
  }
 }
 gallery(k, lift);
}
function roof(k) {
 const { box, surface, beam } = k, rows = [N, 4.39, z0, 6.82, 8.2, 9.45, z1, 11.56, 12.81, 14.19, 15.42, 16.52, S], strips = [W, x0, x1, -112.46, R, -108.63, E], bar = (a, b, y, c = STEEL, d = 0.077, w = d) => beam([a[0], rise(a[0]) + y, a[1]], [b[0], rise(b[0]) + y, b[1]], d, c, "box", "wall", w);
 for (let j = 0; j < rows.length - 1; j++) {
  const z = rows[j], z2 = rows[j + 1]; for (let i = 0; i < strips.length - 1; i++) {
   const x = strips[i], x2 = strips[i + 1]; if (x === x0 && z >= z0 && z2 <= z1) continue;
   const opal = (j === 1 || j === 4 || j === 7 || j === 10) && i !== 0 && i !== 4, q = (x3, z3) => [x3, rise(x3) + 0.091, z3];
   if (surface(opal ? "skylight" : "wall", [q(x, z), q(x, z2), q(x2, z2), q(x2, z)], opal ? 15067353 : j % 2 ? 14210761 : 13815745, [0, 0, 1, 2], [0.94, 0.93, 1, 0.88]), bar([x, z], [x2, z], -0.023, STEEL, 0.101, 0.096), !k.lite) for (let k0 = 1; k0 < 5; k0++) bar([x, z + (z2 - z) * k0 / 5], [x2, z + (z2 - z) * k0 / 5], 0.058, opal ? 11911096 : 11382693, 0.024, 0.03);
  }
 }
 for (const z of [N, S]) for (const [x, u] of [[W, R], [R, E]]) {
  bar([x, z], [u, z], 0.089, ANTHRACITE, 0.116, 0.27); const bottom = 4.018; box((u + x) / 2, bottom, z, u - x, 0.125, 0.124, DARK); const cnt = x === W ? 12 : 6;
  for (let j = 0; j < cnt; j++) { const p = x + (u - x) * j / cnt, b = x + (u - x) * (j + 1) / cnt; beam([p, j % 2 ? rise(p) : bottom, z], [b, j % 2 ? bottom : rise(b), z], 0.057, STEEL, "box"); }
 }
 for (const x of [W, x0, x1, R, E]) box(x, rise(x) - 0.064, (N + S) / 2, 0.124, 0.216, S - N + 0.126, STEEL);
 for (const x of [-117.54, -116.45, -115.32, -113.08, -111.83, -109.62, -108.481, -107.52]) {
  const spans = x > x0 && x < x1 ? [[N, z0], [z1, S]] : [[N, S]]; for (const [from, to] of spans) box(x, rise(x) - 0.092, (from + to) / 2, 0.073, 0.145, to - from, STEEL);
 }
 for (const z of [z0, z1]) bar([x0, z], [x1, z], 0.093, ANTHRACITE, 0.136, 0.232); for (const x of [x0, x1]) box(x, rise(x) + 0.12, (z1 + z0) / 2, 0.134, 0.21, z1 - z0, 7829611);
 for (const x of [W, E])
  box(x, rise(x) + 0.037, (N + S) / 2, 0.193, 0.196, S - N + 0.252, 4804426), box(x, rise(x) + 0.121, (N + S) / 2, 0.208, 0.031, S - N + 0.308, 9672075);
 const mastZ = bankRear + 0.156; box(R + 0.21, rise(R + 0.21) - 0.17, (mastZ + 4.462) / 2, 0.174, 0.145, mastZ - 4.462 + 0.1, STEEL);
 const supports = [[W + 0.244, [4.462, 14.731, 17.314]], [R + 0.21, [mastZ, 16.356]], [E - 0.101, [4.462, 7.154, 10.615, 14.125, 17.314]]]; for (const [x, zs] of supports)
  for (const z of zs) {
   const height = rise(x) - 0.06;
   if (box(x, height / 2 + 0.013, z, 0.15, height, 0.157, STEEL), box(x, 0.221, z, 0.3, 0.274, 0.3, 8354928), box(x, 0.388, z, 0.277, 0.062, 0.28, ANTHRACITE), box(x, height - 0.114, z, 0.251, 0.154, 0.271, ANTHRACITE), k.block(x, z, 0.306, 0.306, "Rimba \xB7 roof mast"), !k.lite) for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(x + dx * 0.109, 0.43, z + dz * 0.108, 0.034, 0.037, 0.033, 10264470);
   const zz = z > 12 ? -1 : 1; beam([x, height - 0.918, z], [x, height - 0.121, z + 0.82 * zz], 0.082, STEEL, "box");
  }
 for (const z of [7.154, 10.615, 14.125])
  bar([R, z], [E, z], -0.29, STEEL, 0.103, 0.123), bar([R, z], [E, z], -0.129, STEEL, 0.082, 0.106);
 for (const z of [4.462, 17.314]) for (const [a, b] of [[W, R], [R, E]]) bar([a, z], [b, z], -0.16, DARK, 0.127, 0.165);
 function batten(a, b) {
  bar(a, b, -0.267, 4869188, 0.091, 0.099);
  function strip(y, c, style) { beam([a[0], rise(a[0]) + y, a[1]], [b[0], rise(b[0]) + y, b[1]], 0.057, c, "box", style, 0.065); }
  k.inLayer("now", () => strip(-0.329, WARM, "lamp")), k.inLayer("after", () => strip(-0.329, 8354153, "wall"));
 }
 for (const [x, z, dx, dz] of [
  [-118.378, 4.468, 2.476, 0.865], [-117.324, 11.574, 2.156, 1.286], [-118.204, 14.562, 2.128, 1.14], [-114.053, 7.585, 2.362, 1.725], [-113.483, 11.174, 1.986, 1.338],
  [-113.686, 15.477, 2.463, 1.466], [-109.762, 5.464, 2.224, 2.444], [-109.371, 10.177, 1.316, 1.845], [-109.738, 14.01, 1.896, 1.766]
 ])
  batten([x, z], [x + dx, z]), batten([x + dx, z], [x + dx, z + dz]), z > 11.51 && batten([x + dx, z], [x + dx, z - 0.74]);
 for (const x of [W + 0.119, E - 0.178]) { const pipeH = rise(x) - 0.11; box(x, 0.07 + pipeH / 2, 4.451, 0.085, pipeH, 0.085, 8752521); for (const y of [0.453, 1.649, 3.37]) box(x, y, 4.451, 0.109, 0.069, 0.103, 10857124); }
}
function aging(k) {
 k.inLayer("after", () => {
  for (const [x, z] of [[x0, z1], [x1, z0], [x1, z1], [E, 6.27], [E, 14.07], [W, 12.26], [R, 17.71]]) {
   let p = [x, rise(x) - 0.027, z]; const count = k.lite ? 5 : 11; for (let i = 0; i < count; i++) {
    const a = [x + 0.078 * Math.sin(i * 0.69), p[1] - (k.lite ? 0.191 : 0.098), z + 0.051 * Math.cos(i)]; k.beam(p, a, 0.015, 6049848, "box"); for (const s of [-1, 1]) {
     const dx = s * (0.06 + k.rng() * 0.115);
     k.surface( "leaf", [a, [a[0] + dx * 0.8, a[1] + 0.017, a[2] + 0.03], [a[0] + dx, a[1] - 0.116, a[2] + 0.045], [a[0] + dx * 0.12, a[1] - 0.087, a[2] + 0.09]], k.rng() < 0.5 ? 5468976 : 7704896 );
    }
    p = a;
   }
  }
  for (let j = 0; j < (k.lite ? 23 : 73); j++) {
   const a = TAU * k.rng(), d = 1.71 + 1.89 * k.rng(), x = Math.cos(a) * d + ax, z = Math.sin(a) * d + az; if (x < W + 0.1) continue; const s = 0.043 + k.rng() * 0.067;
   k.surface( "leaf", [[x - s, 0.103, z], [x, 0.107, z - 0.038], [x + s, 0.11, z + 0.019], [x, 0.114, z + 0.047]], [9071414, 7960638, 8811320][j % 3] );
  }
 });
}
function installRimba(T, a, { lite = a.lite ?? !1 } = {}) {
 const parents = [...new Set([a.scene, a.present, a.after].filter(Boolean))], start = parents.map((p) => p.children.length), k = arrivalKit(T, { ...a, lite }, finishPalette(T, lite), "rimba", [0, 0], 0, 26197124);
 // Hang double-sided TAR UMT banner from the central east roof truss (z=10.615, clear >= 3.47m above floor).
 // The loop below lifts every newly added child (including a.sign meshes on a.scene) by RIMBA_TILE.lift once.
 const bx = (R + E) / 2, bz = 10.615, bw = 3.0, bh = 0.78, by = 3.86;
 for (const dx of [-1.15, 1.15]) {
  const px = bx + dx, chord = rise(px) - 0.29, topY = by + bh / 2;
  k.box(px, (chord + topY) / 2, bz, 0.032, chord - topY, 0.032, STEEL);
 }
 a.sign?.("TAR UMT", bx, by, bz, bw, bh, { background: "#1b3556", color: "#f6f2e8", aspect: bw / bh, yaw: 0 });
 floor(k), ring(k), bank(k), roof(k), aging(k); const site = k.finish(), cx = (W + E) / 2, cz = (N + S) / 2;
 for (let i = 0; i < parents.length; i++) for (const o of parents[i].children.slice(start[i]))
  if (a.highRelief && (o.position.y += RIMBA_TILE.lift), !!o.isLOD) { o.position.set(cx, o.position.y, cz); for (const child of o.children) child.position.set(-cx, 0, -cz); }
 return { site, zones: [{ id: "rimba", displayName: "The Rimba", status: "photo-exterior", bounds: [...RIMBA_BOUNDS] }] };
}
export { RIMBA_ARRIVAL, RIMBA_BANK, RIMBA_BOUNDS, RIMBA_GALLERY, RIMBA_ROOTS, RIMBA_SKYWELL, RIMBA_TREE, installRimba };
