import { campusProfile } from "../campus-height.mjs";
import { top } from "./placement.mjs";
const drop = 1.05, ramp = Object.freeze({ east: -40.79, west: -43.22, north: 6.27, south: 8.87 }), flight = Object.freeze({ east: -40.79, west: -45.51, north: -4.81, south: -2.62, count: 7 }), rim = { west: -42.46, east: -40.79, north: -13.47, south: 20.44 }, entryCuts = Object.freeze([ramp, flight, rim].map((r, i) => ({ id: ["yum-front-ramp-cut", "yum-front-stairs-cut", "yum-front-apron-setback"][i], x: (r.west + r.east) / 2, z: (r.north + r.south) / 2, w: r.east - r.west, d: r.south - r.north, feather: 0.025 }))), entryPavingCuts = Object.freeze([{ west: -46, east: -40.79, north: -13.47, south: 20.44 }]), pocketRoutes = Object.freeze({
 "roadside-stairs": [[-40.55, -3.75], [-44.65, -3.75], [-46.54, -3.75], [-49.65, -3.75]], "roadside-ramp": [[-40.55, 7.23], [-43.7, 7.23], [-43.7, 11.54]],
 "coffee-store-to-yum": [[-43.7, 11.54], [-43.7, 14.1], [-43.66, 17.69], [-45.7, 17.69], [-47.89, 17.69], [-50.05, 17.69]]
}), pocketViews = Object.freeze([
 ["front-down-stairs", -42.55, -3.75, Math.PI / 2, -0.31, "yum-front-stair-3"], ["front-round-dining", -47.52, -3.75, Math.PI / 2, -0.09, "yum-hall"],
 ["front-slope", -40.48, 7.54, Math.PI / 2, -0.28, "yum-front-sidewalk"], ["front-coffee-store", -43.71, 11.54, 1.94, 0.03, "yum-foyer"], ["front-restaurant", -43.65, 16.63, 1.51, -0.04, "yum-foyer"]
]);
function subtractEntryFloor(x0, x1, z0, z1) {
 let rows = [[x0, x1, z0, z1]]; for (const { west, east, north, south } of [ramp, flight])
  rows = rows.flatMap(([x, X, z, Z]) => {
   const l = Math.max(x, west), r = Math.min(X, east), n = Math.max(z, north), s = Math.min(Z, south);
   return l >= r || n >= s ? [[x, X, z, Z]] : [[x, X, z, n], [x, X, s, Z], [x, l, n, s], [r, X, n, s]].filter(([a, b, c, d]) => b - a > 1e-6 && d - c > 1e-6);
  });
 return rows;
}
function frontPocket(k) {
 if (!k.a.highRelief) return; const { a, box, panel, bar, solid, support, horizontal, piece, counts } = k; k.set("shell"); for (const cut of entryCuts) a.terrainCut?.(cut);
 const curb = 13090221, rail = 14408653, strip = 14072953;
 function flat(id, x2, X, z2, Z, y, tint) {
  horizontal(x2, X, z2, Z, y, tint, "ceramic", 1.38), box((x2 + X) / 2, y - 0.105, (z2 + Z) / 2, X - x2, 0.2, Z - z2, curb, "coat"), support(id, x2, X, z2, Z, y);
 }
 flat("yum-front-sidewalk", -40.79, -40.02, -13.45, 19.8, drop, 14800330), horizontal(-40.075, -40.025, -13.42, 19.75, drop + 2e-3, 5461843, "metal"); for (const s2 of [ramp, flight])
  for (const z2 of [s2.north, s2.south]) {
   box((s2.west + s2.east) * 0.5, drop * 0.45, z2, s2.east - s2.west, drop * 1.13, 0.104, curb, "coat"); const side = z2 === s2.north ? 1 : -1, rz = z2 + side * 0.113;
   bar([s2.west, 0.78, rz], [s2.east, drop + 0.78, rz], 0.055, rail, "metal", 0.055, "stem"); for (let i = 0; i <= 4; i++) {
    const t = 0.07 + 0.86 * i / 4, x2 = s2.west + (s2.east - s2.west) * t, y = drop * t + 0.78;
    y < drop * 1.015 ? (box(x2, y - 0.036, z2 + side * 0.081, 0.045, 0.045, 0.063, rail, "metal"), box(x2, y - 0.018, rz, 0.043, 0.075, 0.044, rail, "metal")) : (box(x2, (y + drop * 0.99) / 2, rz, 0.043, y - drop * 0.99, 0.043, rail, "metal"), box(x2, drop * 0.99, z2 + side * 0.061, 0.07, 0.047, 0.151, rail, "metal"));
   }
   solid((s2.west + s2.east) / 2, z2, s2.east - s2.west, 0.1);
  }
 const r = ramp, m = drop / (r.east - r.west);
 panel([[r.west, 0, r.south], [r.east, drop, r.south], [r.east, drop, r.north], [r.west, 0, r.north]], 13418925, "ceramic", [0, 0, 2.2, 1.4]), support("yum-front-slope", r.west, r.east, r.north, r.south, drop * 0.5, { slopeX: m, priority: 10 });
 const s = flight, d = (s.east - s.west) / s.count; for (let i = 0; i < s.count; i++) {
  const X = s.east - i * d, x2 = X - d, y = drop * (1 - (i + 1) / s.count);
  horizontal(x2, X, s.north, s.south, y, 13090478, "ceramic", 1.45), horizontal(X - 0.056, X - 0.015, s.north + 0.095, s.south - 0.095, y + 3e-3, strip, "metal"), box((x2 + X) / 2, y - 0.097, (s.north + s.south) / 2, d, 0.187, s.south - s.north, curb, "coat"), panel([[X, y, s.south], [X, y, s.north], [X, y + drop / s.count, s.north], [X, y + drop / s.count, s.south]], 12627606, "coat"), support("yum-front-stair-" + (i + 1), x2, X, s.north, s.south, y, { stair: !0, priority: 10 }), counts.risers++;
 }
 for (let i = 0; i < 32; i++) {
  const c = [-49.23, 35e-4, -3.68], p = (t) => [c[0] + Math.cos(t) * 2.73, c[1], c[2] + Math.sin(t) * 2.73], d2 = 2 * Math.PI / 32;
  panel([c, p((i + 1) * d2), p(i * d2)], i % 2 ? 14209729 : 14011834, "ceramic", [0, 0, 0.9, 1]);
 }
 for (const [x2, z2] of [[-47.87, -5.2], [-47.88, -2.12], [-52.02, -5.25]]) {
  piece("drum", x2, 0.758, z2, 1.35, 0.069, 1.35, 12038816, "poly"), piece("drum", x2, 0.375, z2, 0.155, 0.73, 0.155, 4610644, "metal"), piece("drum", x2, 0.037, z2, 0.66, 0.074, 0.66, 5004883, "metal");
  for (let i = 0; i < 4; i++) {
   const t = (i + 0.5) * Math.PI / 2, xx = x2 + Math.cos(t) * 0.88, zz = z2 + Math.sin(t) * 0.88;
   piece("drum", xx, 0.455, zz, 0.39, 0.055, 0.39, 3827036, "poly"), piece("drum", xx, 0.22, zz, 0.054, 0.45, 0.054, 4212810, "metal");
  }
  solid(x2, z2, 1.95, 1.78);
 }
 const x = -46.39, z = 15.72;
 box(x, 0.46, z, 0.58, 0.92, 1.91, 8484458, "coat"), box(x + 0.08, 0.94, z, 0.78, 0.07, 2.02, 8419700, "metal"), box(x - 0.36, 1.66, z, 0.12, 1.42, 2.4, 12688240, "coat"), box(x - 0.22, 2.42, z, 0.46, 0.37, 2.44, 3426116, "coat"), k.artFace("restaurant", x + 0.017, 2.42, z, 2.11, 0.28, Math.PI / 2, "poster");
 for (const i of [-1, 0, 1])
  box(x + 0.12, 1.02, z + i * 0.51, 0.3, 0.105, 0.355, 14668989, "ceramic"), piece("drum", x - 0.02, 1.12, z + i * 0.51, 0.23, 0.11, 0.23, 10777658, "poly");
 solid(x, z, 0.84, 2.04); const segments = 12, insideEdge = -40.8 - 0.15 / 2; for (const z2 of [rim.north, rim.south]) {
  const north = z2 === rim.north, end = z2 + (north ? -0.018 : 0.018); for (let i = 0; i < segments; i++) {
   const x2 = rim.west + (insideEdge - rim.west) * i / segments, X = rim.west + (insideEdge - rim.west) * (i + 1) / segments, y = Math.max(0, campusProfile(x2, z2) - top), Y = Math.max(0, campusProfile(X, z2) - top), face = [[x2, -0.24, z2], [X, -0.24, z2], [X, Y, z2], [x2, y, z2]], cap = [[x2, y, z2], [X, Y, z2], [X, Y, end], [x2, y, end]];
   panel(north ? face : [...face].reverse(), curb, "coat"), panel(north ? cap : [...cap].reverse(), curb, "coat");
  }
  const start = -41.61; solid((start + rim.east) / 2, z2, rim.east - start, 0.046);
 }
 for (const [z2, Z] of [[rim.north, -13.45], [19.8, rim.south]])
  box(-40.8, drop * 0.51, (z2 + Z) / 2, 0.15, drop * 1.06, Z - z2, curb, "coat"), solid(-40.8, (z2 + Z) / 2, 0.115, Z - z2);
 for (const [z2, Z] of [[-13.45, s.north], [s.south, r.north], [r.south, 19.8]]) {
  const len = Z - z2; box(-40.8, drop * 0.51, (z2 + Z) / 2, 0.15, drop * 1.06, len, curb, "coat"), bar([-40.8, drop + 0.61, z2], [-40.8, drop + 0.61, Z], 0.047, rail, "metal", 0.047, "stem");
  for (let i = 0; i <= Math.ceil(len / 1.7); i++) { const t = i / Math.ceil(len / 1.7); box(-40.8, drop + 0.29, z2 + t * len, 0.041, 0.63, 0.041, rail, "metal"); }
  solid(-40.8, (z2 + Z) / 2, 0.115, len);
 }
}
export { drop, entryCuts, entryPavingCuts, flight, frontPocket, pocketRoutes, pocketViews, ramp, subtractEntryFloor };
