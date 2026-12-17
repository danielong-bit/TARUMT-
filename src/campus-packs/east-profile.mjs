const EAST_LEVELS = Object.freeze({ north: -3.03, middle: -4.16, south: -5.28 }), EAST_REFINEMENTS = Object.freeze([
 { x: 280.9, z: -37.85, w: 5.5, d: 5.1 },
 // shoulders of the upper café walk
 { x: 317.3, z: -27.95, w: 26.6, d: 7.5 },
 // intermediate junctions
 { x: 342.6, z: -32.1, w: 7, d: 5.6 },
 // SE / SF and roof seam
 { x: 334.63, z: -45.49, w: 2.15, d: 0.83 },
 // SE rear doorway
 { x: 338.4, z: -44.5, w: 41.6, d: 5.9 }
]), c = Math.cos(0.151), s = Math.sin(0.151), mix = (a, b, t) => a + (b - a) * t, clip = (t) => Math.max(0, Math.min(1, t));
function smooth(t) { return t = clip(t), t * t * (3 - 2 * t); }
function run(x, from, to) { const t = clip((x - from) / (to - from)); return t * (0.76 + 0.24 * t * (3 - 2 * t)); }
const { north: N, middle: M, south: S } = EAST_LEVELS;
function eastTerraceHeight(x, z, underlying) {
 if (x < 237 || x > 383 || z < -81 || z > 31 || underlying === null) return underlying;
 const mask = smooth((x - 237) / 24) * smooth((383 - x) / 22) * smooth((z + 81) / 18) * smooth((31 - z) / 18), bank = mix(N, S, run(z, -40.35, -35.3)), cafe = mix(N, M, run(z, -39.45, -31.7)) + (S - M) * run(z, -28.18, -23.86), west = mix(bank, cafe, smooth((x - 278.15) / 5.5)), v = (x - 335.478) * s + (z + 39.814) * c, f = clip((x - 336.2) / 9.92), start = 9.76 - 3.34 * f, end = 16.91 - 8.34 * f, east = mix(N, M, run(v, -8.38, -6.21)) + (S - M) * run(v, start, end);
 return mix(underlying, mix(west, east, smooth((x - 303.7) / 13.85)), mask);
}
export { EAST_LEVELS, EAST_REFINEMENTS, eastTerraceHeight };
