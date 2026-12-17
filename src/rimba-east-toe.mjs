import { smooth } from "./grade-field.mjs";
const RIMBA_EAST_TOE = Object.freeze({
 x: -104.91, half: 0.82, core: 0.411, pavingNorth: 2.94, blendNorth: 3.52, rampNorth: 4.1, lift: 0.068
}), { x, half, core, pavingNorth, blendNorth, rampNorth, lift } = RIMBA_EAST_TOE, rimbaEastToeCut = Object.freeze({ west: x - half, east: x + half, north: pavingNorth, south: rampNorth }), rimbaEastToeLevel = (grade) => grade(x - half, rampNorth) + lift, weight = (u) => 1 - smooth((Math.abs(u - x) - core) / (half - core)), run = (z) => (z - blendNorth) / (rampNorth - blendNorth), easing = (t) => smooth(t) * (0.58 + 0.42 * t), insideRimbaEastToe = (u, z) => Math.abs(u - x) < half && z > blendNorth && z < rampNorth;
function rimbaEastToeFoot(u, z, base, level) { return insideRimbaEastToe(u, z) ? base + (level - base) * easing(run(z)) * weight(u) : base; }
function rimbaEastToePaving(u, z, base, level, skin) {
 const w = weight(u); if (z <= blendNorth) return base + skin * (1 - w * smooth((z - pavingNorth) / (blendNorth - pavingNorth)));
 const t = run(z), top = base + (level - base) * easing(t), edge = base + skin, shoulder = edge + (level - edge) * smooth((t - 0.78) / 0.22); return top * w + shoulder * (1 - w);
}
export { RIMBA_EAST_TOE, insideRimbaEastToe, rimbaEastToeCut, rimbaEastToeFoot, rimbaEastToeLevel, rimbaEastToePaving };
