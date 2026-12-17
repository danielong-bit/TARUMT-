import { smooth } from "../grade-field.mjs";
import { roadApron as top } from "./placement.mjs";
const frontageGradeBand = Object.freeze({ x: -36, z: 3.5, w: 12, d: 44 });
function blockLFrontageGrade(x, z, y, arenaY) {
 if (x <= -42 || x >= -29.7 || z <= -19 || z >= 26 || arenaY <= top) return y;
 const weightZ = smooth((z + 19) / 6) * smooth((26 - z) / 6), weightX = smooth((x + 42) / 1.55) * smooth((-29.7 - x) / 0.72), target = top + (arenaY - top) * smooth((x + 39.55) / 8.78);
 return y + (target - y) * weightX * weightZ;
}
function isBlockLWestCurb(road, point) { return road === "gate1-to-library" && point[0] < -39.9 && point[1] > -15 && point[1] < 22; }
export { blockLFrontageGrade, frontageGradeBand, isBlockLWestCurb };
