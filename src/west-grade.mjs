import { workshop } from "./teaching-courts/bay-kit.mjs";
import { gardenCourt, pavilionRise } from "./west-garden.mjs";
import { campusProfile } from "./campus-height.mjs";
const WEST_GRADE_ANCHOR = Object.freeze([-184.62, -6.46]), WEST_CUT = Object.freeze({
 id: "west-g-cut", x: -186.5, z: 17.25, w: 13, d: 13.5, depth: 1.31, gradeAnchor: WEST_GRADE_ANCHOR
}), WEST_WALK = Object.freeze([ [-184.62, 9.48], [-184.62, 13.4], [-184.62, 18.7], [-184.62, 21.64], [-181.28, 21.64], [-181.28, 9.48], [-184.62, 9.48] ]), WEST_DESTINATION = Object.freeze({
 id: "west-g-garden", x: -184.62, z: 18.7, yaw: 0, pitch: -0.055, label: "Red Bricks \xB7 garden stairs"
}), X = -184.62, RX = -181.28, TOP = 10.5, BASE = 16.3, W = 2.7, RW = 2.14, SOUTH_HALF = 1.105, SILL_RISE = 0.078, SILL_SPAN = 0.573, LOW = -1.22, STEP = -LOW / 16, RUN = 0.31, MID = TOP + RUN * 7, END_MID = BASE - RUN * 7, RAMP_END = 20.35, N = -193, E = -180, S = 24, white = "#e8e4d5", cream = "#dcd7c4", wall = "#dbd1b9", dark = "#495650", rail = "#eeeae0", grey = "#b2b1a9", sloped = (z) => LOW * (z - TOP) / (RAMP_END - TOP);
function hasWestGardenThreshold(grade = campusProfile) {
 const sill = grade(...WEST_GRADE_ANCHOR) + LOW + SILL_RISE;
 return [-1, 0, 1].every((u) => { const dz = sill - grade(X + u * SOUTH_HALF, S + 1e-3); return Number.isFinite(dz) && dz > -0.06 && dz < 0.191; });
}
function westSurfaces({ southOpen = hasWestGardenThreshold() } = {}) {
 const out = [], add = (id, left, right, front, back, y, priority = 12, slopeZ = 0, kind = "stone") => {
  out.push({
   id: "west-g-" + id, x: (left + right) / 2, z: (front + back) / 2, w: right - left, d: back - front, y, yaw: 0, slopeZ, priority, kind, stair: kind === "stairs", gradeAnchor: WEST_GRADE_ANCHOR
  });
 };
 add("head", X - W / 2, E - 0.15, 8.62, TOP, 0, 13), add("garden", N, RX - RW / 2, BASE, S, LOW, 9, 0, "gravel"), add("pavilion-bay", N, X - W / 2, TOP, BASE, LOW, 9, 0, "gravel"), add("ramp-foot", RX - RW / 2, E, RAMP_END, S, LOW, 9), add("ramp", RX - RW / 2, RX + RW / 2, TOP, RAMP_END, LOW * 0.5, 13, LOW / (RAMP_END - TOP));
 for (const [flight, origin, y0] of [["upper", TOP, 0], ["lower", END_MID, LOW * 0.5]])
  for (let j = 0; j < 7; j++) { const from = origin + j * RUN; add(flight + "-" + (j + 1), X - W / 2, X + W / 2, from, from + RUN, y0 - (j + 1) * STEP, 14, 0, "stairs"); }
 return add("mid", X - W / 2, X + W / 2, MID, END_MID, LOW * 0.5, 13), southOpen && add("sill", X - SOUTH_HALF, X + SOUTH_HALF, S - SILL_SPAN, S, LOW + SILL_RISE, 16), add("pavilion", -191.54, -187.4, 13.9, 18.04, LOW + pavilionRise, 15, 0, "tile"), out;
}
function railing(k, A, B, { height = 0.933, posts = !0, atGrade = !0, ink = rail, spacing = 0.184 } = {}) {
 const [x, y, z] = A, [xx, yy, zz] = B, len = Math.hypot(xx - x, zz - z), axis = Math.atan2(xx - x, zz - z), pt = (u, h) => [x + u * (xx - x), y + u * (yy - y) + h, z + u * (zz - z)];
 k.beam(pt(0, height), pt(1, height), 0.056, ink, "metal", "scene", 0.066), k.beam(pt(0, 0.097), pt(1, 0.097), 0.032, ink, "metal"); const steps = Math.max(1, Math.ceil(len / spacing));
 for (let i = 0; i <= steps; i++) {
  const post = posts && (i === 0 || i === steps || i % 9 === 0); k.beam(pt(i / steps, post ? 0 : 0.087), pt(i / steps, height), post ? 0.047 : 0.019, ink, "metal");
 }
 atGrade && k.block((x + xx) / 2, (z + zz) / 2, 0.075, len + 0.039, axis);
}
function enclosure(k, eastOpen, southOpen) {
 const wallRun = (x0, z0, x1, z1, h = 0.06, hh = h) => {
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), bottom = -2.519, rise = hh - h, mid = (h + hh) * 0.5, height = mid - bottom, along = [dx, rise, dz], across = [0.189 * dz / len, 0, -0.189 * dx / len];
  k.oriented(x, mid - height / 2, z, across, [0, height, 0], along, wall, "cement"), k.beam([x0, h + 0.036, z0], [x1, hh + 0.036, z1], 0.075, grey, "stone", "scene", 0.241), railing(k, [x0, h + 0.07, z0], [x1, hh + 0.07, z1], { height: 0.843, spacing: 0.244 });
 }, west = N + 0.039, east = E - 0.039, north = TOP + 0.039, south = S - 0.039, sw = LOW + 0.131, se = -0.673;
 if (wallRun(west, north, west, 13.46), wallRun(west, 13.46, west, 18.826, 0.06, sw), wallRun(west, 18.826, west, south, sw), southOpen) {
  wallRun(west, south, X - SOUTH_HALF, south, sw), wallRun(X + SOUTH_HALF, south, east, south, sw + 0.201, se); const width = SOUTH_HALF * 2, front = S - SILL_SPAN;
  k.box(X, LOW + SILL_RISE - 0.157, S - SILL_SPAN / 2, width, 0.314, SILL_SPAN, "#d2c8af", "stone");
  for (const z of [front + 0.05, S - 0.05]) k.plane("U", X, LOW + SILL_RISE + 3e-3, z, width - 0.119, 0.023, "#817665"); for (const side of [-1, 1]) {
   const x = X + side * SOUTH_HALF;
   k.box(x, LOW + 0.212, south, 0.202, 0.426, 0.202, cream, "cement"), k.box(x, LOW + 0.434, south, 0.226, 0.045, 0.226, "#ae9d85", "stone"), k.block(x, south, 0.19, 0.19);
  }
 } else wallRun(west, south, east, south, sw, se);
 wallRun(west, north, X - W * 0.5, north), wallRun(east, north, east, 13.94), wallRun(east, 13.94, east, 19.975, 0.06, se), wallRun(east, 19.975, east, eastOpen ? 21.2 : south, se), eastOpen && wallRun(east, 23.2, east, south, se);
 const L = X + W * 0.5, R = RX - RW * 0.5;
 k.box((L + R) / 2, -0.568, TOP + 0.115, R - L, 1.532, 0.222, cream, "stone"), k.block((L + R) / 2, TOP + 0.115, R - L, 0.222), k.oriented((RX + RW / 2 + E) / 2, -1.151, 15.423, [E - RX - RW / 2, 0, 0], [0, 1.67, 0], [0, -0.762, 9.855], cream, "cement"), k.block((RX + RW / 2 + E) / 2, 15.423, E - RX - RW / 2, 9.855);
}
function stair(k, surfaces) {
 const foot = LOW - 0.115, south = X + W / 2, head = surfaces.find((s) => s.id === "west-g-head");
 k.box(head.x, -0.087, head.z, head.w, 0.174, head.d, cream, "cement"), k.box(X, -0.081, 7.33, W, 0.162, 2.58, cream, "stone");
 for (const x of [X - 0.76, X + 0.76]) k.plane("U", x, 19e-4, 7.336, 0.018, 2.55, "#938d81");
 for (const z of [6.68, 7.31, 7.94, 8.57, 9.26, 9.91]) { const dx = z < 8.62 ? X : head.x, w = z < 8.62 ? W : head.w; k.plane("U", dx, 2e-3, z, w - 0.03, 0.014, "#a89e8e"); }
 for (const item of surfaces.filter((s) => /west-g-(upper-|lower-|mid$)/.test(s.id))) {
  const { x, y, z, w, d } = item;
  k.box(x, (y + foot - 0.038) / 2, z, w - 0.024, y - foot - 0.038, d, wall, "stone"), k.box(x, y - 0.019, z, w, 0.038, d - 1e-3, white, "stone"), k.box(x, y - 0.031, z + d / 2 - 0.012, w - 0.016, 0.039, 0.025, "#999783", "metal");
  for (let i = 0; i < 2; i++) k.plane("U", x, y + 35e-4, z + d / 2 - 0.049 - i * 0.031, w - 0.103, 0.018, dark); if (item.id === "west-g-mid")
   for (let j = -2; j <= 2; j++) k.plane("U", x + j * 0.48, y + 2e-3, z, 6e-3, d - 0.14, "#afa793");
 }
 for (const side of [-1, 1]) {
  const x = X + (W / 2 - 0.063) * side, profile = [[TOP, -8e-3], [MID, LOW / 2], [END_MID, LOW / 2], [BASE, LOW]]; for (let i = 1; i < profile.length; i++) {
   const [a, b] = profile[i - 1], [c, d] = profile[i]; railing(k, [x, b, a], [x, d, c]), k.beam([x, b + 0.018, a], [x, d + 0.018, c], 0.115, white, "stone", "scene", 0.084);
  }
  const sx = X + side * (W * 0.5 - 2e-3); k.box(sx, -0.893, 13.4, 0.029, 0.348, 1.25, "#38785d"); for (let r = 0; r < 2; r++) for (let i = -2; i <= 2; i++) {
   const z = 13.4 + i * 0.235, y = -0.962 + r * 0.138; k.box(sx + side * 0.016, y, z, 0.014, 0.082, 0.184, "#284b41"), k.box(sx + side * 0.027, y - 0.044, z, 0.017, 0.012, 0.184, "#64a480");
  }
 }
 const left = south, right = RX - RW / 2, cap = -0.59, dz = BASE - TOP;
 k.box((left + right) / 2, (cap + foot) / 2, (TOP + BASE) / 2, right - left, cap - foot, dz, "#8b8a75", "cement"), k.block((left + right) / 2, (TOP + BASE) / 2, right - left, dz);
 const center = (left + right) / 2;
 k.box(center, cap + 0.025, 13.51, right - left, 0.054, dz - 0.241, "#ccaf86", "stone"), k.plane("U", center, cap + 0.054, 13.52, right - left - 0.119, dz - 0.441, "#68543b"), k.box(center, cap - 0.283, BASE + 4e-3, right - left - 0.087, 0.421, 0.049, "#328067");
 for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
  const x = center + (i - 1) * 0.25, y = cap - 0.193 - 0.177 * j; k.box(x, y, BASE + 0.031, 0.196, 0.121, 0.013, "#284b41"), k.box(x, y - 0.05, BASE + 0.043, 0.196, 0.016, 0.016, "#69a377");
 }
 for (let j = 0; j < 13; j++) {
  const z = 10.971 + j * 0.411, x = center + 0.038 * Math.sin(j * 0.96); for (let n = 0; n < 10; n++) {
   const angle = n * 2.4 + j, life = 0.63 + 0.25 * Math.cos(n * 3.5 + j * 0.695), q = (u, v, r) => [x + 0.349 * (u * Math.sin(angle) + v * Math.cos(angle)), cap + 0.057 + r * life, z + 0.332 * (u * Math.cos(angle) - v * Math.sin(angle))], ink = ["#687f46", "#79934b", "#4c7135", "#879351"][n % 4];
   k.face([q(0, 0, 0), q(0.5, -0.183, 0.5), q(1, 0.018, 0.37), q(0.52, 0.19, 0.48)], ink, "leaf", "scene", [0.51, 0.96, 1.12, 0.82]);
  }
 }
}
function ramp(k, s) {
 const x = s.x, y = s.y, z = s.z, w = s.w, d = s.d, p = (t, v = 0, dy = 0) => [x + v, sloped(t) + dy, t]; k.oriented(x, y - 0.07, z, [w, 0, 0], [0, 0.14, 0], [0, LOW, d], "#d2cbb6", "cement");
 for (const side of [-1, 1]) {
  const v = side * (w / 2 - 0.045); railing(k, p(TOP, v), p(RAMP_END, v), { height: 0.916, spacing: 0.235 }), k.beam(p(TOP, v, 0.025), p(RAMP_END, v, 0.025), 0.084, white, "stone");
  const vv = side * (w / 2 - 9e-3), quad = [p(TOP, vv, -0.032), [x + vv, LOW - 0.092, TOP], [x + vv, LOW - 0.092, RAMP_END], p(RAMP_END, vv, -0.032)];
  k.face(side > 0 ? quad.reverse() : quad, cream, "cement", "scene", 1, [0, 0, 2.5, 0.37]), k.beam(p(TOP, side * (w / 2 - 0.17), 6e-3), p(RAMP_END, side * (w / 2 - 0.17), 6e-3), 0.013, "#aca58e", "paint", "scene", 0.022);
 }
 for (let j = 1; j < 8; j++) { const zz = TOP + d * j / 8; k.beam(p(zz, -w / 2 + 0.108, 4e-3), p(zz, w / 2 - 0.108, 4e-3), 7e-3, "#847b6b", "paint", "scene", 0.013); }
}
function installWestGrade(T, a, { eastOpen = !1, southOpen = hasWestGardenThreshold(), recordOccluder } = {}) {
 if (typeof a.terrainCut != "function" || typeof a.support != "function")
  throw Error("West Garden needs a terrain cut and height-aware support registry");
 a.terrainCut({ ...WEST_CUT }); const surfaces = westSurfaces({ southOpen }); for (const s of surfaces) a.support({ ...s });
 const kit = workshop(T, { ...a, block: (x, z, w, d, yaw = 0) => a.block(x, z, w, d, yaw, { gradeAnchor: WEST_GRADE_ANCHOR }) }, { recordOccluder }), k = kit.district("West Garden \xB7 Red Bricks", [0, 0], 692061);
 k.box((N + E) / 2, LOW - 0.095, (TOP + S) / 2, E - N, 0.19, S - TOP, "#a79e88", "stone"), enclosure(k, eastOpen, southOpen), stair(k, surfaces), ramp(k, surfaces.find((s) => s.id === "west-g-ramp")), gardenCourt(k, LOW, surfaces.find((s) => s.id === "west-g-pavilion")), k.finish();
 const result = kit.finish(); for (const o of result.meshes) o.userData.gradeAnchor = WEST_GRADE_ANCHOR;
 return { ...result, surfaces, cut: WEST_CUT, zones: [{ id: "west-g-court", displayName: "Red Bricks \xB7 garden stairs", status: "photo-exterior", bounds: [N, TOP, E, S] }] };
}
export { WEST_CUT, WEST_DESTINATION, WEST_GRADE_ANCHOR, WEST_WALK, hasWestGardenThreshold, installWestGrade, westSurfaces };
