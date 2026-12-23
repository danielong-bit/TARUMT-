import { campusSiteHeight } from "../campus-height.mjs";
import { riseWest, riseYard, top } from "./placement.mjs";
import "./kit.mjs";
const cream = 14933194, dark = 7828328, pole = 8750456;
function approaches(k) {
 const { a, box, bar, solid, support, horizontal, counts } = k, low = a.highRelief ? campusSiteHeight("yum-c-landing") - top : 0, yard = a.highRelief ? campusSiteHeight("yum-yard-landing") - top : 0;
 k.set("shell");
 function flat(id, x0, x1, z0, z1, y, c = 16184040) {
  box((x0 + x1) / 2, y - 0.109, (z0 + z1) / 2, x1 - x0, 0.21, z1 - z0, 11973542, "coat"), horizontal(x0, x1, z0, z1, y, c), support(id, x0, x1, z0, z1, y);
 }
 flat("yum-c-tile", -68.02, -65.76, 2.06, 6.95, low), flat("yum-c-foot", -68.02, -64.9, 6.95, 9.27, low);
 for (const [x, z] of [[-67.97, 2.11], [-65.85, 2.11], [-67.97, 5.84], [-65.85, 5.84], [-67.97, 9.22], [-65.06, 9.22], [-65.06, 7]])
  box(x, low + 1.4, z, 0.087, 2.8, 0.087, cream, "metal"), box(x, low + 0.17, z, 0.158, 0.34, 0.158, 11709078, "coat"), solid(x, z, 0.163, 0.163);
 for (const [x, z, len, side] of [[-67.97, 6.55, 5.32, 1], [-65.85, 4.48, 4.8, 1], [-66.56, 9.21, 2.78, 0]]) {
  const w = side ? 0.074 : len, d = side ? len : 0.074; solid(x, z, w, d), box(x, low + 0.06, z, w, 0.12, d, dark, "coat");
  for (const h of [0.41, 0.81]) box(x, low + h, z, w, 0.051, d, 14210741, "metal");
  for (let i = 0; i < 4; i++) box(x + (side ? 0 : 1) * (i / 3 - 0.5) * len, low + 0.427, z + (side ? 1 : 0) * (i / 3 - 0.5) * len, 0.048, 0.86, 0.048, 12961452, "metal");
 }
 const oxides = [11815218, 11553334, 10436910, 10830897];
 function hood(x0, x1, z0, z1, y, i) {
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; box(x, y - 0.102, z, w, 0.112, d, 14012873, "metal"), box(x, y - 4e-3, z, w + 0.1, 0.07, d + 0.08, oxides[i % 4], "rib");
  for (const sign of [-1, 1])
   box(x, y - 0.14, z + sign * (d * 0.5 + 0.027), w + 0.12, 0.32, 0.055, 0x98473a, "metal"), box(x + sign * (w * 0.5 + .025), y - 0.14, z, 0.046, 0.32, d, 0x8b4035, "metal");
  for(const sign of [-1,1])for(let j=0,n=Math.ceil(w/.24);j<n;j++)box(x0+w*(j+.5)/n,y-.14,z+sign*(d*.5+.065),.021,.30,.018,0x76352c,"metal");
  const lines = Math.ceil(w / 0.251); for (let j = 0; j < lines; j++) box(x0 + w * (j + 0.5) / lines, y + 0.045, z, 0.018, 0.035, d + 0.08, 12803389, "metal");
  box(x, y - 0.224, z, 0.062, 0.152, d, 12895407, "metal");
 }
 hood(-68.18, -65.62, 1.92, 6.76, low + 2.91, 0), hood(-68.18, -64.46, 6.71, 9.49, low + 2.95, 1); const W = riseWest, S = riseYard; if (a.highRelief)
  for (const q of [W, S]) a.terrainCut?.({ ...q, id: q.id + "-cut" });
 function steps(spec, lower, west) {
  const count = west ? 12 : 10, len = west ? spec.w : spec.d, width = west ? spec.d : spec.w, lead = west ? 0.68 : 0, tail = west ? 0.85 : 0, mid = west ? 1.18 : 0, tread = (len - lead - tail - mid) / count, dy = -lower / count, A = west ? spec.x - len / 2 : spec.z + len / 2, level = (i) => lower + i * dy, loc = (u, v) => west ? [A + u, spec.z + v] : [spec.x + v, A - u], span = (du, dv) => west ? [du, dv] : [dv, du], place = (u, z, y, l, w, h, c, s = "coat") => {
   const [x0, z0] = loc(u, z), [dx, dz] = span(l, w); box(x0, y, z0, dx, h, dz, c, s);
  };
  function segment(id, u, l, h, tread2 = !1) {
   const [x, z] = loc(u + l * 0.5, 0), [w, d] = span(l, width), depth = h - lower + 0.29;
   if (box(x, h - depth * 0.5 - 2e-3, z, w, depth, d, 12499886, "coat"), horizontal(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, tread2 ? 14868700 : 16578283), support(spec.id + "-" + id, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, { stair: tread2 }), tread2) {
    place(u + 0.032, 0, h + 3e-3, 0.06, width - 0.19, 5e-3, 7566182, "metal"), place(u + 0.085, 0, h + 3e-3, 0.016, width - 0.19, 5e-3, 11183232, "metal");
    for (const side of [-1, 1]) place(u + l * 0.5, side * (width / 2 - 0.081), h + 0.065, l, 0.147, 0.129, 14934224); counts.risers++;
   }
  }
  lead && segment("start", 0, lead, lower), mid && segment("landing", lead + tread * 6, mid, level(6)), tail && segment("head", len - tail, tail, 0);
  for (let i = 0; i < count; i++) segment(String(i + 1).padStart(2, "0"), lead + i * tread + (i >= 6 ? mid : 0), tread, level(i + 1), !0); for (const sign of [-1, 1]) {
   const v = sign * (width * 0.5 - 0.069), [x, z] = loc(len / 2, v), [w, d] = span(len, 0.139); solid(x, z, w, d); const buttress = (u, y, height = 0.92) => {
    place(u, v, y + height / 2 - 0.074, 0.063, 0.074, height + 0.164, cream, "metal"), west && height > 1.7 && place(u, v, y + 0.085, 0.156, 0.155, 0.226, 11775388, "metal");
   }, handrail = (u0, u1, h0, h1, n) => {
    const [x0, z0] = loc(u0, v), [x1, z1] = loc(u1, v);
    for (const h of [0.42, 0.899]) bar([x0, h0 + h, z0], [x1, h1 + h, z1], h === 0.42 ? 0.038 : 0.058, cream, "metal", h === 0.42 ? 0.038 : 0.058, "stem");
    for (let i = 0; i < n; i++) { const f = i / n; buttress(u0 + (u1 - u0) * f, h0 + (h1 - h0) * f); }
   }; if (west) {
    handrail(0, lead, lower, lower, 1), handrail(lead, lead + 6 * tread, lower, level(6), 3), handrail(lead + 6 * tread, lead + 6 * tread + mid, level(6), level(6), 1), handrail(lead + 6 * tread + mid, len - tail, level(6), 0, 3), handrail(len - tail, len, 0, 0, 1), buttress(len, 0);
    for (const [u, y] of [[0.61, lower], [lead + 6 * tread + 0.13, level(6)], [len - tail, 0]]) buttress(u, y, 2.94);
   } else
    handrail(0, len, lower, 0, 5), buttress(len, 0);
  }
  if (west) {
   const unit = len / 5; for (let i = 0; i < 5; i++) {
    const start = A + unit * i, h = level(Math.min(12, i * 3 + 1)) + 3; if (hood(start - 0.048, start + unit + 0.056, spec.z - 1.4, spec.z + 1.4, h, i), i) {
     const gap = Math.max(0.06, level(Math.min(12, i * 3 + 1)) - level((i - 1) * 3 + 1)); box(start, h - 0.08 - gap * 0.5, spec.z, 0.036, gap + 0.08, 2.8, 10240301, "rib");
    }
   }
  }
 }
 steps(W, low, !0), steps(S, yard, !1), flat("yum-yard-foot", -57.07, -54.52, 24.54, 25.99, yard), a.highRelief && (box(-65.26, low + 0.306, 5.83, 0.495, 0.81, 0.48, 3044948, "poly"), box(-65.26, low + 0.745, 5.83, 0.545, 0.095, 0.515, 15120435, "poly"), box(-65.26, low + 0.578, 5.83 + 0.244, 0.24, 0.16, 0.012, 15131070), solid(-65.26, 5.83, 0.545, 0.515));
}
export { approaches };
