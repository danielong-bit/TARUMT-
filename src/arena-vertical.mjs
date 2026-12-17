import { emitSkySurfaces, skySteps, SKY, SKY_ARRIVAL } from "./sports-plan.mjs";
import { sportKit, stipple } from "./sports-kit.mjs";
function arenaHeightAPI(api) {
 return { ...api, block(x, z, w, d, yaw = 0, range) {
  if (!api.support) return api.block(x, z, w, d, yaw, range); if (range) return api.block(x, z, w, d, yaw, { ...range, gradeAnchor: [0, 0] });
  const top = w === 4.25 && d === 5.15 || w === 4 && d === 5 ? 20.5 : w === 0.81 && d === 0.81 ? 20.05 : w === 1.29 && d === 1.46 ? 1.06 : 4.4;
  api.block(x, z, w, d, yaw, { minY: -0.24, maxY: top, gradeAnchor: [0, 0] });
 } };
}
function clipCore(target, points, uv) {
 const y = points[0][1]; if (y < 4.12 || y > 20.517 || points.some((v) => Math.abs(v[1] - y) > 1e-6)) return !1; const planes = [[0, -24.95, 1], [0, -21.05, -1], [2, 9.55, 1], [2, 14.45, -1]];
 for (const [axis, offset, dir] of planes)
  if (points.every((v) => dir * (v[axis] - offset) <= 1e-7)) return !1;
 let poly = points.map((p, i) => [...p, uv[2 * i], uv[2 * i + 1]]); const put = (vs) => {
  if (vs.length < 3) return; const l = vs[0]; for (let i = 1; i < vs.length - 1; i++) {
   const b = vs[i], c = vs[i + 1]; if (Math.abs((b[0] - l[0]) * (c[2] - l[2]) - (b[2] - l[2]) * (c[0] - l[0])) < 1e-6) continue; const n = target.p.length / 3; for (const v of [l, b, c])
    target.p.push(v[0], v[1], v[2]), target.uv.push(v[3], v[4]);
   target.idx.push(n, n + 1, n + 2);
  }
 }; for (const [axis, offset, dir] of planes) {
  const inside = [], outside = []; for (let i = 0; i < poly.length; i++) {
   const a = poly[i], b = poly[(i + 1) % poly.length], u = dir * (a[axis] - offset), v = dir * (b[axis] - offset);
   if (u >= 0 && inside.push(a), u <= 0 && outside.push(a), u * v < 0) { const t = u / (u - v), cut = a.map((c, j) => c + (b[j] - c) * t); inside.push(cut), outside.push(cut); }
  }
  if (put(outside), poly = inside, poly.length < 3) break;
 }
 return !0;
}
const corePost = (x, z) => x < -20.76 && x > -25.25 && z > 9.22 && z < 14.78;
function buildWestStairs(T, api, parent, { firedClay, concrete }) {
 const count = emitSkySurfaces(api), H = SKY.heights, roof = SKY.roof, shell = sportKit(T, parent, "Sky Field \xB7 west link"), kit = sportKit(T, parent, "Sky Field \xB7 return stair"), { box: B, beam, sign } = kit, lamp = (x, y, z, w, d) => B(x, y, z, w, 0.037, d, 16771525, 0, 0, 0, kit.glowing), enclosure = (x, z, w, d, minY, maxY) => {
  !api.support && minY > 1.76 || api.block(x, z, w, d, 0, { minY, maxY });
 }, C = 13223864, rail = 8623504, brick = 12286044, coal = 3490627, lemon = 15910504, cream = 15855329, shellWall = (x, z, w, d, y0, y1, material, color = 16777215) => {
  shell.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, color, 0, 0, 0, material), enclosure(x, z, w, d, y0, y1);
 }; for (const z of [9.575, 14.425]) shellWall(-23, z, 4, 0.15, -0.04, roof + 2.85, firedClay);
 shellWall(-21.075, 12.63, 0.15, 3.74, -0.04, roof + 2.85, firedClay), shellWall(-21.075, 10.205, 0.15, 1.11, 2.54, roof, firedClay), shellWall(-21.075, 10.205, 0.15, 1.11, roof + 2.54, roof + 2.85, concrete), shell.box(-23, roof + 2.93, 12, 4.19, 0.19, 5.26, 12763056), shell.box(-23, roof + 3.04, 12, 4.26, 0.049, 5.32, 6912376), enclosure(-24.925, 12, 0.15, 5, -0.04, roof + 2.82);
 for (const [z, d] of [[10.06, 1.12], [13.94, 1.12]]) shell.box(-24.925, 11.65, z, 0.15, 23.43, d, 16777215, 0, 0, 0, firedClay); for (let i = 0; i < H.length; i++) {
  const y = H[i], top = i === 6 ? roof + 2.85 : H[i + 1];
  shell.box(-24.925, y + 0.57, 12, 0.15, 1.16, 2.76, 16777215, 0, 0, 0, firedClay), shell.box(-24.925, top - 0.19, 12, 0.15, 0.38, 2.76, 13881540);
  for (let j = -4; j <= 4; j++) B(-24.917, (y + 1.1 + top - 0.3) / 2, 12 + j * 0.323, 0.085, top - y - 1.4, 0.055, 8162692, 0, 0, 0, kit.dark);
  for (const h of [1.13, 1.66, 2.23]) B(-24.916, y + h, 12, 0.072, 0.047, 2.78, 8096133, 0, 0, 0, kit.dark);
 }
 for (const y of [0.039, roof]) {
  for (const z of [9.672, 10.755]) shell.box(-20.96, y + 1.245, z, 0.128, 2.49, 0.047, 6912887);
  shell.box(-20.96, y + 2.49, 10.21, 0.15, 0.08, 1.165, 8556944), shell.box(-20.968, y + 5e-3, 10.21, 0.28, 0.013, 1.16, 14073207), shell.sign(
   -20.943, y + 1.65, 11.79, 1.65, 0.563, Math.PI / 2, y < 1 ? "SKY FIELD   \u2191" : "BAYU WALK   \u2193", y < 1 ? "L6   /   GAME ROUTE" : "G    /    GAME ROUTE"
  ), shell.sign(-20.942, y + 1.63, 13.357, 0.75, 0.79, Math.PI / 2, y < 1 ? "G" : "6", "", { number: !0, bare: !0, bg: "#a04031" });
 }
 shell.box(-20.09, 3.14, 4.94, 2.79, 0.56, 0.082, 2505011), shell.sign(-20.09, 3.142, 4.895, 2.78, 0.54, Math.PI, "SKY FIELD    \u2191", "L6    /    GAME ROUTE"), shell.sign(-20.09, 3.142, 4.984, 2.78, 0.54, 0, "BAYU WALK    \u2191", "G    /    ARENA");
 for (const dx of [-1.12, 1.12]) shell.box(-20.09 + dx, 3.805, 4.94, 0.028, 0.835, 0.028, 6912884);
 shell.box(-9.46, 3.035, 0, 0.068, 0.51, 2.56, 2505011), shell.sign(-9.416, 3.035, 0, 2.55, 0.508, Math.PI / 2, "SKY FIELD    \u2191", "L6    /    WEST LINK"), shell.sign(-9.504, 3.035, 0, 2.55, 0.508, -Math.PI / 2, "BAYU WALK   \u2191", "G    /    ARENA");
 for (const dz of [-1.06, 1.06]) shell.box(-9.46, 3.546, dz, 0.027, 0.527, 0.027, 6912884);
 const nosing = kit.map("non-slip terrazzo", (g, w, h) => stipple(g, w, h, "#cccac0", 0.18), 192, 128, { roughness: 0.83 }), treads = (ki) => ki % 2 === 0 ? 12499890 : 12171953, slopeEnd = SKY.run / 2;
 for (const r of skySteps()) {
  const { x, level, k, y0, y1, dz, risers } = r, span = SKY.run / risers, rise = (y1 - y0) / risers, z0 = 12 - dz * slopeEnd; for (let j = 0; j < risers; j++) {
   const z = z0 + dz * (j + 0.5) * span, y = y0 + (j + 0.5) * rise;
   B(x, y - 0.102, z, 1.813, 0.204, span + 6e-4, treads(j)), B(x, y + 3e-3, z - dz * (span * 0.5 - 0.029), 1.801, 7e-3, 0.046, j === 0 || j === risers - 1 ? lemon : coal);
  }
  B(x, (y0 + y1) / 2 - 0.199, 12, 1.807, 0.135, Math.hypot(SKY.run, y1 - y0) + 0.026, 12698295, 0, 0, -Math.atan2(dz * (y1 - y0), SKY.run)); for (const offset of [-0.788, 0.788]) {
   const sx = x + offset, yA = y0 + 1.005, yB = y1 + 1.005;
   enclosure(sx, r.z, 0.053, SKY.run, y0 - 0.01, y1 + 1.035), beam([sx, yA, z0], [sx, yB, 12 + dz * slopeEnd], 0.053, rail), beam([sx, yA - 0.429, z0], [sx, yB - 0.429, 12 + dz * slopeEnd], 0.032, rail);
   for (let j = 0; j <= 4; j++) { const t = j / 4; B(sx, y0 + (y1 - y0) * t + 0.498, z0 + dz * SKY.run * t, 0.036, 1.024, 0.036, rail, 0, 0, 0, kit.dark); }
  }
  if (k % 2 === 1) {
   const marked = level + 1; B(-23, y0 - 0.087, 13.845, 3.77, 0.174, 1.308, nosing.map ? 16777215 : C, 0, 0, 0, nosing);
   for (const h of [1.03, 1.23]) B(-23, y0 + h, 14.329, 3.697, 0.048, 0.022, h < 1.2 ? 8094326 : 11042902);
   sign(-23, y0 + 1.65, 14.31, 2.93, 0.55, Math.PI, "SKY FIELD   \u2192", "L" + level + "   /   L" + marked + "      \xB7      BAYU WALK   \u2190"), lamp(-23, y0 + 2.516, 13.845, 1.26, 0.089), B(-23, y0 + 2.557, 13.845, 1.36, 0.063, 0.124, coal);
  }
 }
 for (let i = 0; i < H.length; i++) {
  const y = H[i]; i > 0 ? B(-23, y - 0.087, 10.155, 3.81, 0.174, 1.308, nosing.map ? 16777215 : C, 0, 0, 0, nosing) : B(-23, 0.045, 10.155, 3.81, 9e-3, 1.308, C);
  const accent = i === 0 ? 6585456 : i === 6 ? 2975101 : 10441799;
  B(-23, y + 0.83, 9.666, 3.68, 0.151, 0.03, accent), B(-23, y + 0.715, 9.666, 3.68, 0.039, 0.03, accent), B(-23, y + 0.15, 9.671, 3.68, 0.194, 0.036, 7830642), sign(-23.93, y + 1.55, 9.704, 1.061, 1.154, 0, i === 0 ? "G" : String(i), "", { number: !0, bare: !0, bg: i === 6 ? "#236079" : "#963e30" }), sign(-22.127, y + 1.61, 9.704, 1.997, 0.51, 0, i === 6 ? "SKY FIELD  \u2192" : i === 0 ? "BAYU WALK  \u2192" : "SKY FIELD  \u2192", i === 6 ? "L6    /    TRACK + PITCH" : i === 0 ? "G   /   ARENA" : "BAYU WALK   \u2190"), lamp(-23, y + 2.57, 10.226, 1.51, 0.087), B(-23, y + 2.612, 10.226, 1.61, 0.059, 0.12, coal), i > 0 && i < 6 && (B(-21.159, y + 1.16, 10.223, 0.014, 2.319, 1.092, 5267035), B(-21.192, y + 1.05, 10.223, 0.045, 0.066, 0.965, 11053212), sign(-21.181, y + 1.65, 10.223, 0.84, 0.257, -Math.PI / 2, "STAFF ONLY", "", { bare: !0, bg: "#343e3d" }));
 }
 B(-23.942, 1.116, 10.869, 1.823, 2.236, 0.115, coal); for (let j = 0; j < 6; j++) B(-23.942, 0.38 + j * 0.24, 10.793, 1.604, 0.066, 0.052, 5464413);
 enclosure(-23.942, 12.591, 1.883, 3.56, -0.04, 2.241), enclosure(-23, 12, 0.234, SKY.run, -0.04, roof + 1.04), B(-23, 10.603, 12, 0.075, 21.22, SKY.run, 12500404);
 for (const h of [0.25, 0.59, 1]) B(-22.036, roof + h, 10.85, 1.888, 0.043, 0.045, rail); for (const x of [-22.921, -22.03, -21.202]) B(x, roof + 0.498, 10.85, 0.047, 1, 0.046, rail);
 return enclosure(-22.04, 10.85, 1.886, 0.06, roof - 0.08, roof + 1.09), shell.end(), kit.end(), { count, arrival: SKY_ARRIVAL, shell: shell.root, detail: kit.root };
}
export { arenaHeightAPI, buildWestStairs, clipCore, corePost };
