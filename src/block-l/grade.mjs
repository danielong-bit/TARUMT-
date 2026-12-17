import { smooth } from "../grade-field.mjs";
import { branch, riseWest, riseYard } from "./placement.mjs";
const mix = (a, b, t) => a + (b - a) * t, westFoot = riseWest.x - riseWest.w * 0.5, westHead = riseWest.x + riseWest.w * 0.5, yardHead = riseYard.z - riseYard.d * 0.5, yardFoot = riseYard.z + riseYard.d * 0.5, yardMid = branch.yardPad[1], yardEnd = yardMid + branch.yardPad[3] * 0.5, yardLeft = branch.yardPad[0] - branch.yardPad[2] * 0.5, serviceEdge = branch.rear[0] - branch.rear[2] * 0.5, serviceEnd = branch.rear[1] + branch.rear[3] * 0.5;
function bank(t) { return t < 0.15 ? t * t / (2 * 0.15 * (1 - 0.15)) : t > 1 - 0.15 ? 1 - (1 - t) * (1 - t) / (2 * 0.15 * (1 - 0.15)) : (t - 0.15 * 0.5) / (1 - 0.15); }
function yumApproachGrade(x, z, y, raw) {
 if (x <= -69 || x >= -46 || z <= -12 || z >= 37) return y; if (x < westHead && z < 18) {
  const turn = smooth((-1 - z) / (-1 - serviceEnd)), lo = westFoot - 3.9 * turn, hi = mix(westHead, serviceEdge, turn); if (x <= lo || x >= hi) return y;
  const u = x - lo, lead = 0.68, tail = 0.85, mid = 1.18, run = (riseWest.w - lead - tail - mid) / 2, flights = 0.5 * (smooth((u - lead) / run) + smooth((u - lead - run - mid) / run)), side = 1 - smooth((Math.abs(z - riseWest.z) - 1.4) / 4.4), t = mix(smooth(u / (hi - lo)), flights, side), target = mix(raw(lo, z), raw(hi, z), t);
  return mix(y, target, smooth(Math.min((z + 12) / (serviceEnd + 12), (18 - z) / 7)));
 }
 if (x > -66 && z > yardHead) {
  const foot = raw(x, yardMid), target = z < yardFoot ? mix(raw(x, yardHead), foot, bank((z - yardHead) / riseYard.d)) : z <= yardEnd ? foot : mix(foot, raw(x, 37), smooth((z - yardEnd) / (37 - yardEnd)));
  return mix(y, target, smooth(Math.min((x + 66) / (yardLeft + 66), (-46 - x) / 5)));
 }
 return y;
}
export { yumApproachGrade };
