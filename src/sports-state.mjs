import { SKY } from "./sports-plan.mjs";
const roof = Object.freeze({ id: "arena-sky", displayName: "Sky Field  \xB7  Arena L6" }), stairs = Object.freeze({ id: "arena-link", displayName: "Sky Field  \xB7  Game stair" }), hall = Object.freeze({ id: "ua-concourse", displayName: "Sports Complex  \xB7  Block UA" }), place = (zone, surface, cover, above = !0) => Object.freeze({
 zone, above, sound: Object.freeze({ surface, roof: cover, bayu: 0, train: 0, lateral: 0 })
}), turf = place(roof, "turf", 0), running = place(roof, "rubber-track", 0), edge = place(roof, "concrete", 0), covered = place(roof, "roofed-concrete", 0.91), link = place(stairs, "stairs", 0.27), veranda = place(hall, "tile", 0.91, !1);
function fieldSound(x, z) {
 const dz = Math.max(Math.abs(z) - SKY.halfStraight, 0), r = Math.hypot(x, dz), inner = SKY.inner, outer = inner + SKY.laneWidth * SKY.lanes;
 return r >= inner - 0.132 && r <= outer + 0.072 ? running : r < inner - 0.132 ? turf : x > 20.36 && x < 29.34 && Math.abs(z) < 15.2 ? covered : edge;
}
function sportsAt({ x, z, supportId: id }) {
 return id === "ground" ? x >= 53.35 && x <= 61.98 && (z >= -120.38 && z <= -111.9 || x >= 57.98 && z >= -121.8 && z <= -108.14) ? veranda : null : typeof id != "string" || !id.startsWith("arena.") ? null : id === "arena.sky-field" || id.startsWith("arena.rim.") || id === "arena.rim-west" || id === "arena.rim-west-edge" ? fieldSound(x, z) : id.startsWith("arena.flight.") || id.startsWith("arena.north.") || id.startsWith("arena.south.") ? link : null;
}
export { sportsAt };
