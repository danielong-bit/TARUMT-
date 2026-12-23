const rad = Math.PI / 180, groups = [
 // Name; apartment/low-rise masses [x,z,bearing,w,d,levels];
 // pitched terrace rows [x,z,bearing,w]; mixed canopy runs [a,b,jitter,size].
 [
  "Barat",
  [
   [-382, -115, 44, 22, 9, 4], [-398, -95, 44, 31, 9, 4], [-369, -77, 43, 35, 10, 4], [-355, -104, 43, 26, 9, 4], [-395, 237, 0, 36, 10, 3], [-429, 237, 0, 24, 10, 3], [-417, 257, 90, 21, 8, 3],
   [-405, -317, 0, 22, 19, 15], [-443, -318, -45, 22, 18, 15], [-452, -341, 39, 22, 17, 15], [-425, -374, 44, 25, 18, 15], [-396, -402, 44, 23, 18, 15], [-401, -358, 45, 24, 18, 15]
  ], [[-382, 22, 28, 36], [-387, 45, 27, 32], [-398, 72, 23, 35], [-418, 69, 35, 29], [-411, 95, 24, 37], [-382, 134, 4, 39], [-386, 156, 5, 32], [-431, 128, 15, 37]],
  [
   [-361, -134, -356, 192, 11, 1], [-391, -204, -427, 185, 13, 1.2], [-378, 212, -383, 303, 10, 0.96], [-392, -130, -391, -184, 8, 0.92], [-405, 271, -299, 278, 12, 1.18],
   [-367, -227, -304, -256, 6, 1]
  ]
 ],
 [
  "Utara", [ [95, -312, 42, 23, 15, 27], [71, -291, 42, 23, 15, 27], [70, -343, 42, 23, 15, 27], [46, -322, 42, 23, 15, 27], [-2, -481, -48, 27, 22, 31], [28, -452, 42, 34, 21, 31] ],
  [
   [-270, -214, 46, 32], [-247, -220, 45, 28], [-245, -253, 45, 40], [-214, -253, 48, 38], [-182, -253, 47, 34], [-153, -256, 48, 40], [-196, -288, 40, 32], [-233, -291, 47, 34], [-182, -296, 40, 31]
  ],
  [
   [-340, -210, -200, -209, 11, 0.93], [-362, -259, -137, -260, 22, 0.93], [-175, -245, 51, -257, 19, 0.89], [-128, -295, -72, -314, 16, 1.21], [-55, -205, 43, -218, 9, 0.73],
   [59, -233, 214, -271, 20, 0.95], [142, -298, 353, -333, 16, 1.23], [237, -215, 432, -236, 21, 1.03], [353, -188, 432, -241, 10, 0.93]
  ]
 ],
 [
  "Timur",
  [
   [475, -175, -2, 29, 6, 5], [475, -165, -2, 29, 6, 5], [498, -128, -2, 29, 6, 5], [498, -118, -2, 29, 6, 5], [467, 57, 32, 40, 6, 5], [451, 49, 32, 40, 6, 5], [425, 91, 35, 40, 6, 5],
   [437, 107, 35, 40, 6, 5], [429, 130, 34, 40, 5, 5], [434, 148, 35, 32, 6, 5], [419, 465, -22, 40, 19, 18], [442, 521, 68, 39, 18, 18]
  ], [], [ [439, -169, 431, -16, 17, 1.2], [453, -304, 471, 13, 27, 1.18], [426, 0, 410, 175, 8, 0.92], [464, 20, 491, 211, 17, 1.16], [430, 201, 391, 303, 13, 1.16], [466, 265, 368, 319, 12, 1.04] ]
 ],
 [
  "Selatan timur",
  [
   [400, 278, 70, 18, 9, 5], [422, 292, -19, 18, 10, 5], [205, 343, 39, 30, 7, 5], [228, 358, 40, 29, 8, 5], [202, 366, 41, 25, 7, 5], [268, 362, 9, 35, 9, 5], [275, 344, 12, 32, 8, 5],
   [310, 327, 6, 28, 7, 5], [337, 326, 12, 35, 8, 5], [348, 310, 13, 30, 7, 5], [44, 452, 45, 26, 12, 14]
  ], [[57, 287, 43, 40], [31, 298, 44, 35], [126, 370, 46, 37], [107, 404, 46, 35], [65, 432, 44, 38]],
  [ [30, 278, 171, 253, 13, 0.84], [47, 343, 191, 303, 19, 1.1], [134, 266, 306, 272, 17, 0.82], [279, 268, 415, 272, 15, 0.91], [217, 311, 396, 362, 15, 0.88] ]
 ],
 [
  "Selatan barat",
  [
   [-253, 285, 13, 21, 8, 3], [-251, 303, 14, 24, 9, 4], [-205, 323, 18, 22, 15, 5], [-184, 311, 18, 24, 8, 4], [-185, 345, 16, 35, 20, 3], [-230, 345, -72, 31, 26, 4], [-246, 366, 17, 17, 5, 4],
   [-188, 391, 16, 26, 13, 4], [-206, 417, 17, 26, 13, 4], [-183, 243, 61, 25, 12, 3], [-253, 354, 17, 15, 6, 3]
  ],
  [
   [-123, 241, 46, 36], [-105, 261, 46, 38], [-79, 273, 47, 48], [-99, 307, 46, 46], [-72, 309, 46, 40], [-31, 288, 43, 32], [-24, 306, 44, 33], [5, 271, 42, 36], [24, 261, 42, 32], [-55, 331, 42, 36]
  ],
  [
   [-314, 243, -158, 238, 11, 0.91], [-391, 303, -253, 311, 21, 1.14], [-343, 267, -217, 276, 13, 0.82], [-265, 311, -131, 279, 12, 1.12], [-148, 263, -99, 242, 8, 0.8], [-139, 324, 26, 296, 16, 0.9],
   [-102, 256, 7, 280, 8, 0.73], [-16, 319, 71, 283, 9, 0.83], [-360, 227, -292, 245, 6, 0.95]
  ]
 ]
];
function facadeMap(T) {
 const rgba = new Uint8Array(16384); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
  const window = x > 7 && x < 57 && y >= 17 && y < 56, k = window ? x === 31 || x === 32 || y === 41 ? 134 : y > 49 ? 44 : y >= 40 ? 65 : y > 24 ? 86 : 114 : y > 58 ? 182 : y < 6 ? 221 : 255, j = (y * 64 + x) * 4;
  rgba[j] = window ? k * 0.87 : k, rgba[j + 1] = k, rgba[j + 2] = window ? k * 1.15 : k, rgba[j + 3] = 255;
 }
 const map = new T.DataTexture(rgba, 64, 64);
 return map.name = "Setapak \xB7 balcony tile", map.wrapS = map.wrapT = T.RepeatWrapping, map.magFilter = T.LinearFilter, map.minFilter = T.LinearMipmapLinearFilter, map.generateMipmaps = !0, map.needsUpdate = !0, map;
}
function groveMap(T) {
 const rgba = new Uint8Array(262144); let state = 462151;
 function rand() { return state = Math.imul(state, 1664525) + 1013904223 >>> 0, state / 4294967296; }
 for (let k = 0; k < 4; k++) {
  const bush = k === 2, patch = (x, y, a, b, l, t = !1) => {
   const lo = Math.max(4, Math.floor(x - a)), hi = Math.min(123, Math.ceil(x + a)); for (let j = Math.max(1, Math.floor(y - b)); j <= Math.min(123, y + b); j++) for (let i = lo; i <= hi; i++) {
    const d = ((i - x) / a) ** 2 + ((j - y) / b) ** 2; if (d > 1 || !t && d > 0.64 && rand() < 0.13) continue;
    const q = (((k >> 1) * 128 + j) * 256 + (k & 1) * 128 + i) * 4, c = t ? l : l * (0.68 + rand() * 0.56);
    rgba[q] = t ? c * 21 : c * 20, rgba[q + 1] = t ? c * 15 : c * 42, rgba[q + 2] = t ? c * 9 : c * 13, rgba[q + 3] = 255;
   }
  }, branch = (x, y, X, Y, w) => {
   const n = Math.ceil(Math.hypot(X - x, Y - y)); for (let i = 0; i <= n; i++) patch(x + (X - x) * i / n, y + (Y - y) * i / n, w * (1 - 0.47 * i / n), 1.4, 0.6, !0);
  }, spine = k === 0 ? 54 : k === 1 ? 67 : 60, split = bush ? 11 : k === 3 ? 46 : 30; branch(64, 0, spine, split, 2.68), branch(spine, split, spine + 7, 91, 1.9); const clumps = [];
  for (let i = 0; i < 15; i++) {
   const side = i % 2 ? 1 : -1, dx = side * (8 + rand() * 38), x = 62 + dx, y = (bush ? 70 : k === 0 ? 91 : 87) - Math.abs(dx) * (bush ? 0.61 : k === 3 ? 0.78 : 0.52) + rand() * 22, w = 8 + rand() * 10, h = w * (k === 0 ? 0.59 : bush ? 1.32 : 1.01), X = spine + (x - spine) * 0.61, Y = split + (y - split) * 0.3 + rand() * 11;
   branch(spine, split, X, Y, 1.59), branch(X, Y, x, y, 1.12), clumps.push([x, y, w, h]), bush && clumps.push([x, y * 0.29, w * 1.13, h * 1.47]);
  }
  clumps.sort((a, b) => a[1] - b[1]); for (const [x, y, w, h] of clumps) {
   const l = (0.45 + 0.64 * y / 110 - 0.16 * (x - 64) / 48) * (0.81 + rand() * 0.38); patch(x, y, w * 0.86, h * 0.85, l * 0.56); for (let j = 0; j < 33; j++) {
    const a = rand() * Math.PI * 2, u = 0.42 + rand() * 0.61, dy = Math.cos(a) * u;
    patch(x + w * Math.sin(a) * u, y + h * dy, 1.1 + rand() * 4.2, 1 + rand() * 3.1, l * (0.87 + dy * 0.39 + rand() * 0.23));
   }
  }
 }
 const map = new T.DataTexture(rgba, 256, 256);
 return map.name = "Setapak \xB7 rain trees and understory", map.magFilter = T.LinearFilter, map.minFilter = T.LinearMipmapLinearFilter, map.generateMipmaps = !0, map.needsUpdate = !0, map;
}
function districtCells(data, i) {
 const [name, blocks, rows, woods] = data, cell = (x, z) => i === 0 ? +(z > 0) : i === 1 ? +(x > 0) : i === 2 ? +(z > 210) : 0, bins = Array.from({ length: i < 3 ? 2 : 1 }, (_, n) => [name + (n ? " II" : ""), [], [], []]);
 for (const t of blocks) bins[cell(t[0], t[1])][1].push(t); for (const t of rows) bins[cell(t[0], t[1])][2].push(t);
 for (const t of woods) bins[cell((t[0] + t[2]) * 0.5, (t[1] + t[3]) * 0.5)][3].push(t); return bins;
}
function buildSector(T, group, grade, lite, seed) {
 let state = seed >>> 0;
 function random() { return state = Math.imul(state, 1664525) + 1013904223 >>> 0, state / 4294967296; }
 const positions = [], colors = [], uv = [], indices = [], palette = /* @__PURE__ */ new Map(), vertex = (x, y, z, hex, f = 1, u = 0.05, v = 0.17) => {
  const id = positions.length / 3; positions.push(x, y, z); let colour = palette.get(hex);
  return colour || (colour = new T.Color(hex), palette.set(hex, colour)), colors.push(colour.r * f, colour.g * f, colour.b * f), uv.push(u, v), id;
 }, quad = (a, b, c, d) => indices.push(a, b, c, a, c, d), [, blocks, rows, trees] = group; let crowns = 0, groves = 0;
 function volume(x, z, angle, w, d, levels, terrace = !1) {
  const c = Math.cos(angle * rad), s = Math.sin(angle * rad), base = grade(x, z), top = base + levels * (levels > 8 ? 1.64 : 1.97), color = [13815745, 14734013, 13157294, 14473424, 12698813, 14601394][Math.floor(random() * 6)], a = w * 0.5, b = d * 0.5, pt = (u, h, v, hex, f, U, V) => vertex(x + u * c + v * s, h, z - u * s + v * c, hex, f, U, V), bottom = base - 4, wall = (u, v, du, dv, lo, hi, f, c2, rep, tiles) => {
   const U = rep ?? 0.05, V = tiles ?? 0.17, X = rep ? 0 : 0.05, Y = tiles ? 0 : 0.17;
   quad( pt(u, lo, v, c2, f * 0.69, X, Y), pt(u + du, lo, v + dv, c2, f * 0.69, U, Y), pt(u + du, hi, v + dv, c2, f, U, V), pt(u, hi, v, c2, f, X, V) );
  }, cover = (u, v, ww, dd, h, hex, f) => quad(pt(u, h, v, hex, f), pt(u + ww, h, v, hex, f), pt(u + ww, h, v + dd, hex, f), pt(u, h, v + dd, hex, f)); for (const sign of [-1, 1]) {
   const sunny = 0.73 + 0.28 * sign * s;
   if (wall(-a, sign * b, w, 0, bottom, top, sunny, color, Math.round(w / 2.15), levels + 2), wall(sign * a, -b, 0, d, bottom, top, 0.61 - sign * c * 0.24, color), levels > 8) {
    const q = sign * (b + 0.22); for (const u of [-a * 0.84, -a * 0.14, a * 0.62])
     wall(u, q, w * 0.085, 0, base, top + 1, sunny * 1.31, 15262938), wall(u, q, 0, -sign * 0.24, base, top + 1, 0.65, 12828857);
    wall(-a - 0.13, q, w + 0.26, 0, top - 0.52, top + 0.36, 0.83, 14011840);
   }
  }
  if (levels > 8) {
   cover(-a, -b, w, d, top + 0.15, 8950425, 0.8), wall(-a * 0.65, -b * 0.44, a * 0.98, 0, top, top + 1.48, 0.62, 14277075), wall(-a * 0.65, b * 0.46, a * 0.98, 0, top, top + 1.48, 0.8, 14277075);
   for (const u of [-a * 0.65, a * 0.33]) wall(u, -b * 0.44, 0, b * 0.9, top, top + 1.48, 0.51, 14277075); cover(-a * 0.65, -b * 0.44, a * 0.98, b * 0.9, top + 1.48, 12435391, 1);
  } else {
   const e = a + 0.26, g = b + 0.53, peak = top + (terrace ? 1.66 : 1.25), end = e - g * 0.62, roof = (terrace ? [10897463, 10048584, 8805202, 12078649, 7828597] : [9327946, 8085078, 7828600])[Math.floor(random() * (terrace ? 5 : 3))];
   for (const side of [-1, 1]) {
    const tint = 0.9 + 0.35 * side * s;
    if (quad(pt(-e, top, side * g, roof, tint), pt(e, top, side * g, roof, tint), pt(end, peak, 0, roof, tint * 1.18), pt(-end, peak, 0, roof, tint * 1.18)), indices.push(pt(e * side, top, -g, roof, 0.68), pt(e * side, top, g, roof, 0.68), pt(end * side, peak, 0, roof, 0.83)), wall(-e, side * g, 2 * e, 0, top - 0.22, top, 0.68, 4932160), terrace) {
     const y = top - 1.99;
     if (quad(pt(-a, y, side * b, 7367015, 0.62), pt(a, y, side * b, 7367015, 0.62), pt(a, y - 0.56, side * (b + 1.8), roof, 0.98), pt(-a, y - 0.56, side * (b + 1.8), roof, 0.98)), !lite) for (let u = -a + 0.6; u < a - 1; u += 4.2) wall(u, side * (b + 0.12), 0.22, 0, base, top, 0.86, 15853774);
    }
   }
  }
 }
 for (const args of blocks) volume(...args); for (const [x, z, a, w] of rows) volume(x, z, a, w, 7.5, 2, !0);
 function finish(groves2, crowns2, blocks2, rows2) {
  const g = new T.BufferGeometry(); for (const [name, list, n] of [["position", positions, 3], ["color", colors, 3], ["uv", uv, 2]]) g.setAttribute(name, new T.Float32BufferAttribute(list, n));
  return g.setIndex(indices), g.computeBoundingSphere(), g.computeBoundingBox(), g.userData = { groves: groves2, crowns: crowns2, blocks: blocks2, rows: rows2, triangles: indices.length / 3 }, positions.length = colors.length = uv.length = indices.length = 0, g;
 }
 // Paired apartment silhouettes beyond the Gate 2 drive. A visual fit to
 // the Jalan Malinja panorama, outside the playable campus boundary.
 const pair = group[0] === "Utara";
 if (pair) {
  const saved = state;
  for (const x of [-75, -39]) volume(x, -187, -12, 28, 16, 38);
  state = saved;
 }
 const buildings = finish(0, 0, blocks.length + (pair ? 2 : 0), rows.length);
 function grove(x, z, y, r, h, k, ink, scale) {
  const count = lite ? 2 : 3, turn = random() * Math.PI; for (let j = 0; j < count; j++) {
   const tile = j && k !== 2 ? k === 0 ? 1 : 0 : k, u = tile % 2 * 0.5, v = (tile >> 1) * 0.5, a = turn + j * Math.PI / count, dx = Math.cos(a) * r, dz = Math.sin(a) * r, dy = h * (1 - 0.058 * j), light = scale * (1 - 0.09 * j), lean = (random() - 0.5) * 0.14;
   quad(
    vertex(x - dx, y, z - dz, ink, 0.37 * scale, u + 8e-3, v + 4e-3), vertex(x + dx, y, z + dz, ink, 0.41 * scale, u + 0.492, v + 4e-3),
    vertex(x + dx * (1 + lean), y + dy, z + dz * (1 + lean), ink, light, u + 0.492, v + 0.493), vertex(x - dx * (1 - lean), y + dy, z - dz * (1 - lean), ink, light * 1.19, u + 8e-3, v + 0.493)
   );
  }
  crowns++;
 }
 const greens = [16775407, 15532006, 16771772, 13298943, 16774860, 15204310, 15466495]; for (const [x, z, X, Z, jitter, size] of trees) {
  const count = Math.max(2, Math.round(Math.hypot(X - x, Z - z) / (10.9 * size))); for (let i = 0; i < count; i++) {
   const t = (i + 0.1 + random() * 0.8) / count, xx = x + (X - x) * t + (random() - 0.5) * jitter, zz = z + (Z - z) * t + (random() - 0.5) * jitter, r = (6.8 + random() * 4.5) * size, h = (8.3 + random() * 9.8) * size, ground = grade(xx, zz), ink = greens[Math.floor(random() * greens.length)], light = 0.69 + 0.6 * random(), geomSeed = state, species = i % 4 === 0 ? 3 : i % 3 === 0 ? 1 : 0;
   if (grove(xx, zz, ground - 1, r, h + 1, species, ink, light), grove(xx - r * 0.12, zz, ground - 1.15, r * 0.92, h * (0.3 + random() * 0.28) + 1.15, 2, ink, light * 0.83), !lite || i % 4 === 0) {
    const dx = xx + r * 0.54, dz = zz - r * 0.24; grove(dx, dz, grade(dx, dz) - 1, r * 0.55, h * 0.68 + 1, 1, ink, light * 1.05);
   }
   state = geomSeed, groves++;
  }
 }
 return [buildings, finish(groves, crowns, 0, 0)];
}
function installSetapakEdge(T, scene, { grade, lite = !1 }) {
 const opts = { vertexColors: !0, fog: !0, side: T.DoubleSide }, mats = [
  new T.MeshBasicMaterial({ ...opts, name: "Setapak \xB7 atmospheric massing", map: facadeMap(T) }),
  new T.MeshBasicMaterial({ ...opts, name: "Setapak \xB7 broadleaf", map: groveMap(T), alphaTest: 0.42 })
 ], root = new T.Group(); return root.name = "Setapak \xB7 neighbourhood silhouettes", groups.forEach((region, i) => districtCells(region, i).forEach((data, j) => {
  buildSector(T, data, grade, lite, 11731 + i * 131 + j * 239).forEach((g, k) => {
   if (!g.index.count) return; const o = new T.Mesh(g, mats[k]); o.name = "Setapak / " + data[0] + (k ? " \xB7 grove" : ""), o.matrixAutoUpdate = !1, o.castShadow = o.receiveShadow = !1, root.add(o);
  });
 })), scene.add(root), root;
}
export { installSetapakEdge };

// Lower-detail masses for the campus view use the walking scene's district plans.
export function* setapakBlocks(){
 for(const [,blocks,rows] of groups){
  for(const [x,z,a,w,d,levels] of blocks)yield [x,z,a*rad,w,d,levels*(levels>8?1.64:1.97),false];
  for(const [x,z,a,w] of rows)yield [x,z,a*rad,w,7.5,3.94,true];
 }
}
