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
export const rampScreenX = -41.3;
function frontPocket(k) {
 if (!k.a.highRelief) return; const { a, box, panel, bar, solid, support, horizontal, piece, counts } = k; k.set("shell"); for (const cut of entryCuts) a.terrainCut?.(cut);
 const curb = 13090221, rail = 14408653, strip = 14072953;
 function flat(id, x2, X, z2, Z, y, tint) {
  horizontal(x2, X, z2, Z, y, tint, "ceramic", 1.38), box((x2 + X) / 2, y - 0.105, (z2 + Z) / 2, X - x2, 0.2, Z - z2, curb, "coat"), support(id, x2, X, z2, Z, y);
 }
 flat("yum-front-sidewalk", -40.79, -40.02, -13.45, 19.8, drop, 14800330), horizontal(-40.075, -40.025, -13.42, 19.75, drop + .016, 5461843, "metal"); for (const s2 of [ramp, flight])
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
 // Slice the inlay into chords. Each strip and its two cut ends share
 // the hall's world-space UVs so the grout continues across the circle.
 const cx = -49.23, cz = -3.68, radius = 2.73, level = .0035, span = 2.4, sand = 0xdcd2bc;
 for (const side of [-1, 1]) for (let i = 0; i < 10; i++) {
  const a = i * Math.PI / 20, b = (i + 1) * Math.PI / 20;
  const wide = radius * Math.cos(a), narrow = radius * Math.cos(b);
  const z = cz + side * radius * Math.sin(a), end = cz + side * radius * Math.sin(b);
  if (i < 9) horizontal(cx - narrow, cx + narrow, Math.min(z, end), Math.max(z, end), level, sand, "ceramic", span);
  for (const sign of [-1, 1]) {
   const x = cx + sign * wide, inner = cx + sign * narrow;
   panel([[x,level,z], [inner,level,z], [inner,level,end]], sand, "ceramic", [x/span, -z/span, inner/span, -end/span]);
  }
 }
 const frame = 0x30383b, trim = 0x8c9595;
 for (const [x2, z2] of [[-47.87, -5.2], [-47.88, -2.12], [-52.02, -5.25]]) {
  piece("drum", x2, .758, z2, 1.35, .069, 1.35, 0xe5d8bb, "poly");
  piece("drum", x2, .729, z2, 1.36, .021, 1.36, trim, "metal");
  piece("drum", x2, .69, z2, .42, .064, .42, frame, "metal");
  piece("drum", x2, .375, z2, .155, .65, .155, frame, "metal");
  piece("drum", x2, .037, z2, .66, .074, .66, frame, "metal");
  k.contact?.(x2, z2, 1.54, 1.54, .007);
  for (let i = 0; i < 4; i++) {
   const t = (i + 0.5) * Math.PI / 2, xx = x2 + Math.cos(t) * 0.88, zz = z2 + Math.sin(t) * 0.88;
   piece("drum", xx, .455, zz, .39, .055, .39, 0x21458d, "poly");
   piece("drum", xx, .412, zz, .32, .035, .32, frame, "metal");
   piece("drum", xx, .22, zz, .076, .4, .076, trim, "metal");
   piece("drum", xx, .022, zz, .237, .044, .237, frame, "metal");
   k.contact?.(xx, zz, .52, .52, .007);
  }
  solid(x2, z2, 1.95, 1.78);
 }
 // WK-27: keep the curved ramp frame and turn its glazing up under the high portal.
 // Both sill posts sit behind the west asphalt edge at x=-40.925.
 const cx0 = -44.14, cx1 = rampScreenX, cz0 = 6.02, cz1 = 9.08, cmid = (cz0 + cz1) * 0.5, cspr = 3.6, crise = 0.44, segs = k.lite ? 6 : 8;
 const archY = (t) => cspr + crise * Math.sin(t * Math.PI), archZ = (t) => cz0 + (cz1 - cz0) * t;
 for (let i = 0; i < segs; i++) {
  const t0 = i / segs, t1 = (i + 1) / segs, z0 = archZ(t0), z1 = archZ(t1), y0 = archY(t0), y1 = archY(t1);
  panel([[cx0, y0, z0], [cx1, y0, z0], [cx1, y1, z1], [cx0, y1, z1]], 0x2e7d47, "awning");
  const head = 5.75;
  panel([[cx1, y0, z0], [cx1, head, z0], [cx1, head, z1], [cx1, y1, z1]], 0x2e7d47, "awning");
  bar([cx1, y0, z0], [cx1, head, z0], 0.041, 0xeef2f5, "metal");
  bar([cx0, y0, z0], [cx1, y0, z0], 0.032, 0x93a4af, "metal");
  for (const xe of [cx0, cx1]) bar([xe, y0 - 0.04, z0], [xe, y1 - 0.04, z1], 0.055, 0xd8dede, "metal");
 }
 bar([cx1, cspr, cz1], [cx1, 5.75, cz1], 0.041, 0xeef2f5, "metal");
 bar([cx1, 5.75, cz0], [cx1, 5.75, cz1], 0.085, 0xeef2f5, "metal");
 for (const xe of [cx0, cx1]) {
  bar([xe, cspr - 0.04, cz0], [xe, cspr - 0.04, cz1], 0.06, 0xd8dede, "metal");
  const ties = k.lite ? [0.25, 0.5, 0.75] : [0.2, 0.4, 0.5, 0.6, 0.8];
  for (const t of ties) bar([xe, cspr - 0.02, archZ(t)], [xe, archY(t) - 0.04, archZ(t)], 0.038, 0xcbd3d5, "metal");
  if (!k.lite) {
   bar([xe, cspr - 0.02, archZ(0.2)], [xe, archY(0.4) - 0.04, archZ(0.4)], 0.03, 0xcbd3d5, "metal");
   bar([xe, cspr - 0.02, archZ(0.8)], [xe, archY(0.6) - 0.04, archZ(0.6)], 0.03, 0xcbd3d5, "metal");
  }
 }
 for (const zc of [cz0, cz1]) {
  box((cx0 + cx1) * 0.5, cspr - 0.05, zc, cx1 - cx0 + 0.08, 0.1, 0.075, 0x5c6669, "metal");
  box(cx1, (drop + cspr) * 0.5, zc, 0.095, cspr - drop, 0.095, 0x6c7578, "metal");
  bar([cx1, cspr - 0.55, zc], [cx1 - 0.5, cspr - 0.05, zc], 0.045, 0x6c7578, "metal");
 }
 // Close the buried lower deck against the Estates terrace. The wall stops
 // at the underside of the upper paving so its walking surface stays open.
 for (const [north, south] of [[-12.52, flight.north], [flight.south, ramp.north]]) {
  const mid = (north + south) / 2, length = south - north;
  box(rim.east, (drop - 0.24) / 2, mid, 0.09, drop + 0.22, length, curb, "coat");
 }
 const segments = 12, insideEdge = -40.8 - 0.15 / 2; for (const z2 of [rim.north, rim.south]) {
  const north = z2 === rim.north, end = z2 + (north ? -0.018 : 0.018); for (let i = 0; i < segments; i++) {
   const x2 = rim.west + (insideEdge - rim.west) * i / segments, X = rim.west + (insideEdge - rim.west) * (i + 1) / segments, y = Math.max(0, campusProfile(x2, z2) - top), Y = Math.max(0, campusProfile(X, z2) - top), face = [[x2, -0.24, z2], [X, -0.24, z2], [X, Y, z2], [x2, y, z2]], cap = [[x2, y, z2], [X, Y, z2], [X, Y, end], [x2, y, end]];
   panel(north ? face : [...face].reverse(), curb, "coat"), panel(north ? cap : [...cap].reverse(), curb, "coat");
  }
  const start = -41.61; solid((start + rim.east) / 2, z2, rim.east - start, 0.046);
 }
 for (const [z2, Z] of [[rim.north, -13.45], [19.8, rim.south]])
  box(-40.8, drop * 0.51, (z2 + Z) / 2, 0.15, drop * 1.06, Z - z2, curb, "coat"), solid(-40.8, (z2 + Z) / 2, 0.115, Z - z2);
 for (const [z2, Z] of [[r.south, 19.8]]) {
  const len = Z - z2; box(-40.8, drop * 0.51, (z2 + Z) / 2, 0.15, drop * 1.06, len, curb, "coat"), bar([-40.8, drop + 0.61, z2], [-40.8, drop + 0.61, Z], 0.047, rail, "metal", 0.047, "stem");
  for (let i = 0; i <= Math.ceil(len / 1.7); i++) { const t = i / Math.ceil(len / 1.7); box(-40.8, drop + 0.29, z2 + t * len, 0.041, 0.63, 0.041, rail, "metal"); }
  solid(-40.8, (z2 + Z) / 2, 0.115, len);
 }
}
export { drop, entryCuts, entryPavingCuts, flight, frontPocket, pocketRoutes, pocketViews, ramp, subtractEntryFloor };
