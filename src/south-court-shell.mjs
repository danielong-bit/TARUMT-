const { PI, cos, sin } = Math, steel = 6778217, zinc = 12369328, cream = 15131092, ochre = 11831889, navy = 2639459, red = 9977650, dark = 3753795, blue = 3430285, phases = [red, 12027445, navy, red, navy], grid = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function grill(w, x, z, len, height = 2.04, alongZ = !0) {
 const { quad, rod, block } = w, p = (u, v) => [x + (alongZ ? 0 : u), v, z + (alongZ ? u : 0)], n = -len / 2, f = len / 2;
 quad("link", p(n, 0.14), p(n, height), p(f, height), p(f, 0.14), 3165762, 1, len / 0.151, (height - 0.14) / 0.15); for (const y of [0.15, height]) rod("frame", p(n, y), p(f, y), 0.042, dark);
 for (const u of [n, f]) rod("steel", p(u, 0.06), p(u, height + 0.02), 0.064, 3888201); block(x, z, alongZ ? 0.08 : len, alongZ ? len : 0.08, "low green fence");
}
function benches(w, x, z, length, side, accent = blue) {
 const { rod, rect, block, lite } = w, dx = (p) => x - side * p; for (let k = 0; k < 3; k++) {
  const y = 0.38 + 0.3 * k, u = dx(0.82 - k * 0.3);
  rect("steel", u, y, z, 0.263, 0.072, length, k === 2 ? accent : 8883845), lite || rect("frame", u - side * 0.136, y - 0.014, z, 0.014, 0.032, length, 12698815);
 }
 const n = Math.ceil(length / 2.2); for (const v of grid(z - length * 0.5 + 0.07, z + length * 0.5 - 0.07, n))
  rod("frame", [dx(0.075), 0.072, v], [dx(0.075), 1.36, v], 0.056, steel), rod("frame", [dx(0.094), 0.06, v], [dx(0.86), 0.06, v], 0.053, steel), rod("frame", [dx(0.09), 0.998, v], [dx(0.87), 0.263, v], 0.061, steel), rod("frame", [dx(0.81), 0.07, v], [dx(0.81), 0.36, v], 0.054, steel);
 rect("steel", dx(0.085), 1.3, z, 0.067, 0.16, length, accent), block(dx(0.49), z, 0.95, length, "three-row bleacher");
}
function archProfile(half, y, rise, x) { return y + rise * cos(PI * 0.5 * x / half); }
function roofSheet(w, s) {
 const { quad, rod, lite } = w, { x, z0, z1, eave, rise, half, scheme } = s, outer = half + (scheme === "east" ? 0.7 : 0.21), over = scheme === "east" ? 0.65 : 0.22, h = (t) => archProfile(outer, eave, rise, t), steps = grid(-outer, outer, lite ? 15 : 26), neutral = 14606296, blush = 15189441, skin = scheme === "volley" ? [blue, neutral, blue, neutral, blue, blush, neutral, blush, neutral, blush] : scheme === "east" ? [neutral, blush, neutral, blush, neutral, blush, neutral] : [neutral, blush, 6847111, neutral, blush], zs = grid(z0 - over, z1 + over, skin.length);
 for (let i = 0; i < steps.length - 1; i++) {
  const l = steps[i], r = steps[i + 1], top = (x0, z, y = 0) => [x + x0, h(x0) + y, z], u0 = l / 2.6, u1 = r / 2.6; for (let j = 0; j < skin.length; j++) {
   const a2 = zs[j], b2 = zs[j + 1]; quad( "roof", top(l, a2), top(l, b2), top(r, b2), top(r, a2), skin[j], 1, 1, 1, "scene", [u0, a2 / 3.45, u0, b2 / 3.45, u1, b2 / 3.45, u1, a2 / 3.45] );
  }
  const a = zs[0], b = zs.at(-1);
  quad( "roof", top(r, a, -0.052), top(r, b, -0.052), top(l, b, -0.052), top(l, a, -0.052), 8752013, 1, 1, 1, "scene", [u1, a / 3.45, u1, b / 3.45, u0, b / 3.45, u0, a / 3.45] );
  for (const z of [a, b]) {
   quad("steel", top(l, z), top(r, z), top(r, z, -0.139), top(l, z, -0.139), cream); const panelY = eave - 0.177;
   quad("shade", top(l, z, -0.135), top(r, z, -0.135), [x + r, panelY, z], [x + l, panelY, z], 12040370);
  }
 }
 const ribs = grid(z0, z1, scheme === "volley" ? lite ? 6 : 8 : lite ? 3 : 4), xx = grid(-half, half, lite ? 10 : 16); for (const z of ribs) {
  const p = (x0, y) => [x + x0, h(x0) - y, z]; for (let j = 0; j < xx.length - 1; j++) {
   const l = xx[j], r = xx[j + 1], m = (l + r) * 0.5;
   rod("frame", p(l, 0.58), p(r, 0.58), 0.055, ochre), rod("frame", p(l, 0.135), p(r, 0.135), 0.044, ochre), rod("frame", p(l, 0.565), p(m, 0.132), 0.029, 13214564), lite || rod("frame", p(m, 0.132), p(r, 0.565), 0.029, 13214564);
  }
 }
 for (const u of grid(-half, half, lite ? 6 : 12)) { const y = h(u) - 0.105; rod("frame", [x + u, y, z0], [x + u, y, z1], 0.049, 7502720); }
 for (let j = 0; j < ribs.length - 1; j++) {
  const a = ribs[j], b = ribs[j + 1];
  if (j % 3 === 0) for (const s2 of [-1, 1]) rod( "frame", [x + half * 0.64 * s2, h(half * 0.64) - 0.61, a], [x - half * 0.64 * s2, h(half * 0.64) - 0.61, b], 0.022, 7829875 );
  for (const side of [-1, 1]) {
   const u = x + half * 0.57 * side, y = h(half * 0.57) - 0.65;
   rod("frame", [u, y, a], [u, y, b], 0.036, 5791325), lite || (w.rect("frame", u, y - 0.033, (a + b) / 2, 0.117, 0.079, 1.19, 4870998), w.rect("frame", u, y - 0.073, (a + b) / 2, 0.094, 0.021, 1.06, cream));
  }
 }
}
function curtain(w, point, len, sill, top, scheme, axis, side) {
 const { quad, rod, lite } = w, n = Math.max(3, Math.floor(len / 1.84)), d = len / n, marks = grid(-len / 2, len / 2, n); for (let i = 0; i < n; i++) {
  const a = marks[i], b = marks[i + 1], r = b - d * 0.24, tin = scheme === "east" ? 11184817 : scheme === "west" ? 10395030 : 10330534, stripe = scheme === "volley" && axis === "long" && i < n / 2 && side === 1 && i % 3 === 1;
  if (quad("roof", point(a, sill), point(a, top), point(r, top), point(r, sill), stripe ? 4942225 : tin, 1, (r - a) * 0.96, (top - sill) / 3.5), quad("glass", point(r, sill), point(r, top), point(b, top), point(b, sill), 11653594), !lite) for (const q of [r, a]) rod("frame", point(q, sill), point(q, top), 0.036, 7633784);
 }
 for (const y of [sill, (sill + top) / 2, top]) rod("frame", point(-len / 2, y), point(len / 2, y), 0.062, steel); const bays = 2 * n; for (let i = 0; i < bays; i++) {
  const start = -len / 2 + len * i / bays, end = start + len / bays; rod("frame", point(start, top - (i % 2 ? 0.02 : 0.5)), point(end, top - (i % 2 ? 0.5 : 0.02)), 0.036, ochre);
 }
 rod("frame", point(-len / 2, top - 0.51), point(len / 2, top - 0.51), 0.059, ochre);
}
function shelter(w, s) {
 const { rect, block, rod } = w, { x, z0, z1, half, eave, scheme } = s, span = z1 - z0, z = (z0 + z1) / 2, sill = scheme === "east" ? 2.18 : 2.58; roofSheet(w, s); for (const side of [-1, 1]) {
  const q = x + side * half, posts = grid(z0, z1, scheme === "volley" ? 9 : 4); for (let i = 0; i < posts.length; i++) {
   let t = posts[i]; scheme === "volley" && (t = [z0, -13.86, -9.68, -5.64, -2.36, 3.16, 7.32, 11.74, 16.02, z1][i]);
   const colour = scheme === "east" ? i % 2 ? red : navy : phases[(i + (side === 1 ? 2 : 0)) % phases.length];
   rect("steel", q, eave / 2, t, 0.138, eave, 0.138, colour), rect("ceramic", q, 0.19, t, 0.215, 0.29, 0.216, 9738643), block(q, t, 0.21, 0.21, "canopy post");
  }
  const p = (a, b) => [q, b, z + a];
  if (curtain(w, p, span, sill, eave - 0.16, scheme, "long", side), rect("steel", q + side * (scheme === "east" ? 0.64 : 0.19), eave - 0.065, z, 0.136, 0.121, span + 0.46, 5265491), scheme !== "east" || side < 0) {
   const y = sill - 0.112, reach = scheme === "volley" ? 0.55 : 0.49;
   w.quad("shade", p(-span / 2, y), p(span / 2, y), [q + side * reach, y - 0.105, z1], [q + side * reach, y - 0.105, z0], 12961468), rod("frame", [q + side * reach, y - 0.105, z0], [q + side * reach, y - 0.105, z1], 0.052, steel);
  }
  const end = side < 0 ? z0 : z1; curtain(w, (u, h) => [x + u, h, end], 2 * half, sill, eave - 0.16, scheme, "end", side); for (const edge of [-1, 1]) {
   const q2 = x + edge * half;
   rod("frame", [q2, sill, end - 2.48 * side], [q2, eave - 0.68, end], 0.048, ochre), rod("frame", [q2, eave - 0.68, end - 2.48 * side], [q2, sill, end], 0.048, ochre), rect("steel", q2 + edge * 0.108, (eave - 0.12) / 2, end, 0.062, eave - 0.12, 0.063, 7830391);
  }
 }
}
export { benches, grill, shelter };
