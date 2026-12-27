import { smooth } from "../grade-field.mjs";
import { branch, riseWest, riseYard } from "./placement.mjs";
const mix = (a, b, t) => a + (b - a) * t, westFoot = riseWest.x - riseWest.w * .5, westHead = riseWest.x + riseWest.w * .5, yardHead = riseYard.z - riseYard.d * .5, yardFoot = riseYard.z + riseYard.d * .5;
const yardMid = branch.yardPad[1], yardEnd = yardMid + branch.yardPad[3] * .5, yardLeft = branch.yardPad[0] - branch.yardPad[2] * .5, serviceEdge = branch.rear[0] - branch.rear[2] * .5, serviceEnd = branch.rear[1] + branch.rear[3] * .5;
const bank = (t) => t < .15 ? t * t / .255 : t > .85 ? 1 - (1 - t) * (1 - t) / .255 : (t - .075) / .85;
function yumApproachGrade(x, z, y, raw) {
 if (x <= -69 || x >= -46 || z <= -12 || z >= 37) return y;
 if (x < westHead && z < 18) {
  const turn = smooth((-1 - z) / (-1 - serviceEnd)), lo = westFoot - 3.9 * turn, hi = mix(westHead, serviceEdge, turn);
  if (x <= lo || x >= hi) return y;
  const u = x - lo, run = (riseWest.w - 2.71) / 2, fl = .5 * (smooth((u - .68) / run) + smooth((u - 1.86 - run) / run));
  const t = mix(smooth(u / (hi - lo)), fl, 1 - smooth((Math.abs(z - riseWest.z) - 1.4) / 4.4));
  return mix(y, mix(raw(lo, z), raw(hi, z), t), smooth(Math.min((z + 12) / (serviceEnd + 12), (18 - z) / 7)));
 }
 if (x > -66 && z > yardHead) {
  const foot = raw(x, yardMid), target = z < yardFoot ? mix(raw(x, yardHead), foot, bank((z - yardHead) / riseYard.d)) : z <= yardEnd ? foot : mix(foot, raw(x, 37), smooth((z - yardEnd) / (37 - yardEnd)));
  return mix(y, target, smooth(Math.min((x + 66) / (yardLeft + 66), (-46 - x) / 5)));
 }
 return y;
}
export { yumApproachGrade };
