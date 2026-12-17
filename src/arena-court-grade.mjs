import { smooth } from "./grade-field.mjs";
const COURT_BENCH = Object.freeze({ x: 46.91, z: 12.84, w: 28.78, d: 26.2, y: 4.2 });
function arenaCourtHeight(x, z, y) {
 if (x <= 25 || x >= 78.5 || z <= -6.4 || z >= 35.1) return y;
 const a = Math.max((32.52 - x) / 7.52, (x - 61.3) / 17.2, 0), north = 4.18 + 1.96 * smooth((x - 30) / 14), b = Math.max((-0.26 - z) / north, (z - 25.94) / 9.16, 0);
 return a >= 1 || b >= 1 ? y : !a && !b ? COURT_BENCH.y : y + (COURT_BENCH.y - y) * (1 - smooth(a)) * (1 - smooth(b));
}
export { COURT_BENCH, arenaCourtHeight };
