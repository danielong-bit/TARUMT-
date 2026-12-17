import { LIBRARY_ANCHOR } from "./campus-library.mjs";
import { LIBRARY_FORECOURT } from "./library-entry-grade.mjs";
const librarySun = Object.freeze({ x: 76, y: 22, z: 37, color: "#ffd39b" });
function libraryMorningWeight(x, z) { const [a2, b2] = LIBRARY_ANCHOR, d = Math.hypot((x - (a2 + 16)) * 0.78, z - b2), t = Math.max(0, Math.min(1, (29 - d) / 17)); return t * t * (3 - 2 * t); }
const [a, b] = LIBRARY_ANCHOR, libraryRainPools = Object.freeze([
 { x: a + 22.62, z: b + 3.05, w: 1.55, d: 3.18, above: 0.061 }, { x: a + 22.94, z: b - 4.25, w: 1.07, d: 1.64, above: 0.057 }
].map((pool) => Object.freeze(pool)));
function rainFitsForecourt({ x, z, w, d }) { const { near, far, width } = LIBRARY_FORECOURT; return x - a - w / 2 > near && x - a + w / 2 < far && Math.abs(z - b) + d / 2 < width / 2; }
export { libraryMorningWeight, libraryRainPools, librarySun, rainFitsForecourt };
