import {buildNow} from "./build-stages.mjs";
import { courtBatches } from "./south-court-buffers.mjs";
import { courtSurface, attachPaint, deck } from "./south-court-skin.mjs";
import { hoop, volleySet, stormScatter } from "./south-court-fixtures.mjs";
import { shelter, benches, grill } from "./south-court-shell.mjs";
const GATE_VAULT = Object.freeze({ x: -19.2, z: 6.95, width: 13.1, depth: 14.4, eave: 4.28, rise: 2.65 }), FOYER_VAULT = Object.freeze({ x: -39.93, z: 58.7, width: 8.16, depth: 14.4, eave: 4.28, rise: 2.65 }), SOUTH_FLOORS = [
 ["west-full", 535, 824, 11, 18], ["north-volley", 576, 773, 11, 16], ["south-volley", 576, 836, 11, 18], ["west-half", 527, 874, 9, 10]
], cool = 3494254, brick = 11028789;
// Registered structural slabs stay as built: approach seams, roof posts and benches
// depend on them. The two volleyball playing surfaces, unlike their run-offs,
// are equal rectangles on the official KL Campus Map (page 1, July 2026).
const VOLLEY_PLAYING_DEPTH = 16;
const GATE_PLAYING_SURFACE = Object.freeze({offsetX: 0.44, width: 6.64, depth: 14.26});
export function southCourtFootprints(map) {
 const courts = SOUTH_FLOORS.map(([id, px, py, width, slabDepth]) => {
  const [x,z] = map(px,py), sport = id.endsWith("volley") ? "volleyball" : id === "west-half" ? "basketball-3x3" : "basketball";
  return Object.freeze({id,sport,x,z,width,depth:sport === "volleyball" ? VOLLEY_PLAYING_DEPTH : slabDepth,slabDepth,yaw:0});
 });
 // Gate-side court is fitted inside the foyer; its play area is offset from its roof.
 const g = GATE_PLAYING_SURFACE;
 courts.push(Object.freeze({id:"gate-full",sport:"basketball",x:FOYER_VAULT.x+g.offsetX,z:FOYER_VAULT.z,width:g.width,depth:g.depth,yaw:0}));
 return Object.freeze(courts);
}
function installGateCourt(T, a, gx, gz) {
 if (a.highRelief === !0) { const fit = (api) => basketball(T, api, FOYER_VAULT, 0, 0, !0); return a.withCampusAxes ? a.withCampusAxes(fit) : fit(a); }
 return basketball(T, a, GATE_VAULT, gx, gz, !1);
}
function basketball(T, a, g, gx, gz, registered) {
 const w = courtBatches(T, a, "Gate basketball", gx + g.x, gz + g.z, registered ? [g.x, g.z] : void 0), { rect } = w; attachPaint(w, a, { isGate: !0 }); const half = g.width / 2;
 shelter(w, { x: 0, z0: -g.depth / 2, z1: g.depth / 2, half, eave: g.eave, rise: g.rise, scheme: "east" }); const centre = registered ? GATE_PLAYING_SURFACE.offsetX : -2.46;
 if (registered) a.support?.({id:"south-court.gate-full",x:g.x+centre,z:g.z,w:GATE_PLAYING_SURFACE.width,d:GATE_PLAYING_SURFACE.depth,y:deck,gradeAnchor:[g.x,g.z],priority:2});
 rect("shade", registered ? 0 : -0.38, 1e-3, 0, registered ? g.width + 0.16 : 12.23, 0.127, 14.43, 10329748), courtSurface(w, "basket", centre, 0, GATE_PLAYING_SURFACE.width, GATE_PLAYING_SURFACE.depth); for (const s of [-1, 1]) {
  hoop(w, centre, s * 6.57, -s), grill(w, centre, s * 7.143, 2.78, 2.01, !1); const seat = s * (registered ? 4.46 : 3.64);
  benches(w, -half + 0.14, seat, 4.01, -1, s < 0 ? cool : brick), grill(w, -half + 0.06, seat, 4.2, 1.89);
 }
 return registered ? gateWalk(w, half) : streetHood(w, g), stormScatter(w, centre, 0, 6.64, 14.26, 77761), { ...w.finish(), hoops: 2, roof: g };
}
function streetHood(w, g) {
 const { rect, rod, block } = w;
 rect("shade", 0, 2.14, 7.73, g.width + 0.43, 0.115, 1.39, 13027519), rect("frame", 0, 2.13, 8.44, g.width + 0.44, 0.13, 0.046, 8817796), rect("ceramic", 0, 0.012, 7.73, g.width + 0.13, 0.117, 1.19, 11118483);
 for (let i = 0; i < 8; i++) {
  const u = (i / 7 - 0.5) * (g.width - 0.39);
  rect("steel", u, 1.07, 8.15, 0.084, 2.14, 0.09, 8884108), rod("frame", [u, 1.82, 8.15], [u, 2.08, 7.85], 0.041, 8949130), block(u, 8.15, 0.087, 0.096, "rain hood post");
 }
}
function gateWalk(w, half) {
 const { rect, rod, quad, block } = w, a = -3, b = 7.5, span = b - a, mid = (a + b) / 2, width = 1.41, edge = half + width, rib = (t, z) => [half + t * width, 2.23 + 0.23 * Math.sin(Math.PI * t), z];
 for (let i = 0; i < 8; i++) { const t = i / 8, u = (i + 1) / 8; quad("shade", rib(t, a), rib(t, b), rib(u, b), rib(u, a), i % 2 ? 14144703 : 14605258); }
 rect("ceramic", half + 0.71, 0.012, mid, 1.35, 0.117, span, 11775385); for (const x of [half + 0.036, edge - 0.036]) rect("frame", x, 2.21, mid, 0.072, 0.1, span, 7568245);
 for (const z of [-2.74, -0.87, 2.48, 5.02]) {
  const x = edge - 0.09; rect("steel", x, 1.1, z, 0.084, 2.2, 0.09, 8358024), block(x, z, 0.087, 0.096, "rain hood post"), rod("frame", [x, 1.97, z], [x - 0.37, 2.2, z], 0.043, 8949130);
 }
 for (const z of [a + 0.02, -0.87, 2.48, 5.02, b - 0.02]) {
  rod("frame", [half, 2.2, z], [edge, 2.2, z], 0.051, 8949130); for (let i = 0; i < 6; i++) rod("frame", rib(i / 6, z), rib((i + 1) / 6, z), 0.036, 8749946);
 }
}
function installSouthCourts(...args){return buildNow(installSouthCourtsStages(...args));}
export function* installSouthCourtsStages(T, a, map) {
 const [west, northCourt, southCourt, halfCourt] = southCourtFootprints(map);
 const {x:bx,z:bz,width:bw,depth:bd} = west, {x,z:nz,slabDepth:vd} = northCourt, {z:sz,slabDepth:sd} = southCourt, {x:tx,z:tz,width:hw,depth:hd} = halfCourt;
 const grouped = a.highRelief === !0, clusters = [];
 // Feet use the actual rigid deck datum, not the bare terrace beneath it.
 // The south volleyball run-off is the same slab, 0.017 below the acrylic at most.
 if(grouped)for(const court of [west,northCourt,southCourt,halfCourt])
  a.support?.({id:"south-court."+court.id,x:court.x,z:court.z,w:court.width,d:court.slabDepth,y:deck,gradeAnchor:court.sport==="volleyball"?[x,60]:[court.x,court.z],priority:2});
 function fresh(label, anchor) { const batch = courtBatches(T, a, label, x, 60, grouped ? anchor : void 0); return attachPaint(batch, a), clusters.push(batch), batch; }
 let w = fresh(grouped ? "West full court" : "West and volleyball", [bx, bz]); const rect = (...args) => w.rect(...args), ux = bx - x, uz = bz - 60;
 shelter(w, { x: ux, z0: uz - 8.88, z1: uz + 8.88, half: 5.37, eave: 5.45, rise: 2.24, scheme: "west" }), courtSurface(w, "basket", ux, uz, bw, bd); for (const s of [-1, 1]) {
  hoop(w, ux, uz + s * 8.24, -s), grill(w, ux, uz + s * 8.81, 5.09, 2.21, !1); const seat = uz + s * 4.71;
  rect("ceramic", ux - 5.57, 6e-3, seat, 1.2, 0.123, 5.88, 10723474), benches(w, ux - 6.1, seat, 5.74, -1, s < 0 ? cool : brick), grill(w, ux - 6.12, seat, 5.86, 2.23);
 }
 stormScatter(w, ux, uz, bw, bd, 19101);yield;
 grouped && (w = fresh("Covered volleyball", [x, 60])), shelter(w, { x: 0, z0: -16.12, z1: 20.63, half: 5.32, eave: 5.68, rise: 2.06, scheme: "volley" });
 const north = nz - 60, south = sz - 60; for (const [court, side] of [[northCourt, 1], [southCourt, -1]]) {
  yield;
  const q = court.z - 60, {width,depth,slabDepth} = court;
  courtSurface(w, "volley", 0, q, width, depth, 0, slabDepth), volleySet(w, 0, q, side); const length = q === north ? 3.88 : 4.88; for (const m of [-1, 1]) {
   const seat = q + m * (length / 2 + 1.82); benches(w, -5.29, seat, length, -1, m < 0 ? cool : brick), grill(w, -5.3, seat, length + 0.04, 2.43); const gap = q === north && m < 0 ? 1.425 : 0;
   grill(w, 5.27, seat + gap / 2, length - 0.19 - gap, 2.42);
  }
  stormScatter(w, 0, q, width, depth, side < 0 ? 7607 : 7423);
 }
 for (const z of [-16.08, 20.54]) grill(w, 0, z, 5.67, 2.29, !1); const mid = (north + vd / 2 + south - sd / 2) / 2;
 rect("ceramic", 0, 0.024, mid, 10.68, 0.081, sz - nz - (vd + sd) / 2 - 0.04, 10592663); for (let i = 0; i < 3; i++) rect("frame", 0, 0.066, mid + (i - 1) * 1.03, 10.6, 3e-3, 0.018, 7962491);
 yield;
 grouped && (w = fresh("West half court", [tx, tz])); const hX = tx - x, hZ = tz - 60;
 courtSurface(w, "half", hX, hZ, hw, hd), hoop(w, hX - 4.07, hZ, 1, !0), grill(w, hX - 4.4, hZ, 7.46, 2.32), stormScatter(w, hX, hZ, hw, hd, 9329);
 const stats = { meshes: 0, triangles: 0, bytes: 0, collision: [] };
 for (const batch of clusters) { yield;const b = batch.finish(); for (const field of ["meshes", "triangles", "bytes"]) stats[field] += b[field]; stats.collision.push(...b.collision); }
 return { ...stats, hoops: 3, nets: 2, shelters: 2, openHalfCourt: !0 };
}
export { FOYER_VAULT, GATE_VAULT, SOUTH_FLOORS, installGateCourt, installSouthCourts };
