// Exact roof caps, as built by ua-sports.mjs; unlike a navigation zone these
// leave the south-west opening free. World coordinates in the existing datum.
const uaRoofs = Object.freeze([
 Object.freeze({kind:'main', x:75.48,z:-117.9,w:35.62,d:20.02}),
 Object.freeze({kind:'return',x:86.915,z:-105.9,w:12.35,d:4.81})
]);
export function uaRoofFootprints(){ return uaRoofs; }
const SKY_ARRIVAL = Object.freeze({
 label: "Sky Field \xB7 Arena L6", id: "arena.sky-field", x: -17.45, z: 5.2, yaw: -1.28, pitch: -0.074
}), SKY = Object.freeze({
 x: 0, z: 0, base: 0.039, roof: 20.53, slab: 20.5, halfStraight: 12.5, inner: 15.3, laneWidth: 0.54, lanes: 8, markWidth: 0.038, net: 30.13, pitchW: 24, pitchD: 37.5, stairX: -23, stairZ: 12,
 stairW: 4, stairD: 5, run: 2.38, heights: Object.freeze([0.039, 4.56, 7.78, 11, 14.22, 17.44, 20.53])
}), UA = Object.freeze({ x: 75.48, z: -115.6, w: 35, d: 24, west: 57.98, poolSide: -103.6 }), UA_ARRIVAL = Object.freeze({ label: "Sports Complex \xB7 UA", id: "ground", x: 47.3, z: -115.6, yaw: -Math.PI / 2, pitch: 0.098 }), SKY_DOOR = Object.freeze({ x: -20.1, z: 10.19, yaw: Math.PI * 0.5 });
function skyStairWalk() {
 const points = [[0, 0], [-20.1, 0], [-20.1, 10.19], [-22.06, 10.19]]; for (let k = 0; k < 6; k++) points.push([-22.06, 13.82], [-23.94, 13.82], [-23.94, 10.19], [-22.06, 10.19]);
 return points.push([-20.1, 10.19], [-17.45, 5.2]), points;
}
function skyPath(i, r = SKY.net) {
 i = (i % 64 + 64) % 64; const L = SKY.halfStraight; if (i < 24) { const a = Math.PI * (i / 24 - 0.5); return [Math.sin(a) * r, L + Math.cos(a) * r]; }
 if (i < 32) return [r, L * (1 - (i - 24) / 4)]; if (i < 56) { const a = Math.PI * (0.5 + (i - 32) / 24); return [Math.sin(a) * r, -L + Math.cos(a) * r]; }
 return [-r, L * ((i - 56) / 4 - 1)];
}
function trackLap(lane = 1, segments = 240) {
 if (!Number.isInteger(lane) || lane < 1 || lane > 8) throw Error("Sky Field: lane 1\u20138 required");
 return Array.from({ length: segments + 1 }, (_, i) => skyPath(i * 64 / segments, SKY.inner + (lane - 0.5) * SKY.laneWidth));
}
function skySteps() {
 const result = [], H = SKY.heights; for (let k = 0; k < 12; k++) {
  const level = k >> 1, half = (H[level + 1] - H[level]) * 0.5, up = k % 2 === 0, y0 = H[level] + (up ? 0 : half); result.push({
   id: "arena.flight." + (k + 1), k, level, up, x: up ? -22.06 : -23.94, dz: up ? 1 : -1, z: 12, y0, y1: y0 + half, risers: level === 0 ? 12 : 9, w: 1.84, d: SKY.run, y: y0 + 0.5 * half,
   slopeZ: (up ? 1 : -1) * half / SKY.run
  });
 }
 return result;
}
function skySurfaces() {
 const a = [];
 function rect(id, x0, z0, x1, z1, y = SKY.roof, priority = 0) { x1 > x0 && z1 > z0 && a.push({ id, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, y, yaw: 0, priority }); }
 const R = 29.92; rect("arena.sky-field", -21, -12.5, R, 12.5), rect("arena.rim-west", -R, -12.5, -21, 9.5), rect("arena.rim-west-edge", -R, 9.5, -25, 12.5); for (const side of [-1, 1]) {
  const cuts = [0, 2, ...Array.from({ length: 36 }, (_, j) => R * Math.sqrt((j + 1) / 36))]; for (let j = 0; j < cuts.length - 1; j++) {
   const hw = Math.sqrt(Math.max(0, R * R - cuts[j] * cuts[j])), u = side * (12.5 + cuts[j]), v = side * (12.5 + cuts[j + 1]), s = "arena.rim." + (side < 0 ? "n." : "s.") + j;
   j === 0 && side > 0 ? (rect(s, -21, u, hw, v), rect(s + ".edge", -hw, u, -25, v)) : rect(s, -hw, Math.min(u, v), hw, Math.max(u, v));
  }
 }
 for (const step of skySteps()) {
  const { x, z, w, d, y, slopeZ, id } = step;
  a.push({ id, x, z, w, d, y, yaw: 0, slopeZ, stair: !0, priority: 3 }), step.up ? rect("arena.north." + step.level, -25, 9.5, -21, 12 - SKY.run / 2, step.y0, 2) : rect("arena.south." + step.level, -25, 12 + SKY.run / 2, -21, 14.5, step.y0, 2);
 }
 return rect("arena.north.6", -25, 9.5, -21, 12 - SKY.run / 2, SKY.roof, 2), a;
}
function emitSkySurfaces(api) {
 if (typeof api.support != "function") return 0; const surfaces = skySurfaces(); for (const q of surfaces) api.support({ ...q, gradeAnchor: [0, 0] }); return surfaces.length;
}
function skyMetrics() {
 const size = (r) => 4 * SKY.halfStraight + 2 * Math.PI * r, lap = trackLap(1, 64); return {
  documented: { officialLaneCount: 8, officialLapMetres: 400, level: 6 },
  model: {
   units: "compressed game units, not metres", laneCount: 8, laneWidth: 0.54, lane1CentrelineAnalytic: size(15.57),
   lane1CentrelineRendered: lap.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - lap[i][0], v[1] - lap[i][1]), 0), netPanels: 64, pitch: [24, 37.5], deck: [61, 86], padHeight: 20.5,
   walkingHeight: 20.53, flights: 12, risers: skySteps().reduce((n, q) => n + q.risers, 0), maxRise: Math.max(...skySteps().map((q) => (q.y1 - q.y0) / q.risers))
  }
 };
}
export { SKY, SKY_ARRIVAL, SKY_DOOR, UA, UA_ARRIVAL, emitSkySurfaces, skyMetrics, skyPath, skyStairWalk, skySteps, skySurfaces, trackLap };
