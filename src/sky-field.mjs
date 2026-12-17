import { SKY, skyPath, skyMetrics } from "./sports-plan.mjs";
import { sportKit, stipple } from "./sports-kit.mjs";
import { buildWestStairs } from "./arena-vertical.mjs";
const { atan2, hypot } = Math, pearl = 16183515, yellow = 15774769, steel = 10265760;
import { skyPaint } from "./sky-paint.mjs";
function buildSkyField(T, api, parent, { firedClay, concrete, path }) {
 const stair = buildWestStairs(T, api, parent, { firedClay, concrete }), skin = sportKit(T, parent, "Sky Field \xB7 trackside"), { box: B, quad, floor, beam } = skin, H = SKY.slab; let guards = 0;
 const block = (x, z, w, d, yaw, minY, maxY) => { api.support && api.block(x, z, w, d, yaw, { minY, maxY }); }; for (let i = 0; i < 64; i++) {
  const [x, z] = skyPath(i), [u, v] = skyPath(i + 1), len = hypot(u - x, v - z), yaw = atan2(z - v, u - x), [a, b] = path(i, SKY.net);
  if (hypot(a - x, b - z) > 1e-5) throw Error("Arena rim changed; realign Sky Field"); const X = (u + x) / 2, Z = (z + v) / 2;
  block(X, Z, len + 0.042, 0.139, yaw, H - 0.04, H + 3.22), B(X, H + 0.128, Z, len + 0.019, 0.198, 0.139, i % 4 === 0 ? 8884618 : 10464168, yaw), B(X, H + 0.634, Z, len + 0.012, 0.042, 0.042, 6913404, yaw, 0, 0, skin.dark), B(X, H + 1.154, Z, len + 0.012, 0.054, 0.076, 7700862, yaw, 0, 0, skin.dark), B(x, H + 0.528, z, 0.072, 0.97, 0.076, steel, yaw, 0, 0, skin.dark), guards++;
 }
 block(23.35, 0, 6.36, 28, 0, H, H + 2.74); for (let k = -3; k <= 3; k++) block(27.19, k * 4.85, 0.19, 0.19, 0, H, H + 4.76); for (const x of [-23, 23]) for (const z of [-24.9, 24.9])
  block(x, z, 0.35, 0.35, 0, H, H + 8.2), B(x, H + 0.268, z, 0.38, 0.496, 0.38, steel), B(x, H + 0.516, z, 0.413, 0.037, 0.413, 7303787), B(x, H + 1.31, z, 0.245, 0.064, 0.245, pearl);
 const net = skin.map("goal mesh", (g, w, h) => {
  g.fillStyle = "rgba(239,241,226,.95)"; for (let i = 0; i < 8; i++)
   g.fillRect(0, 16 * i, w, 1.7), g.fillRect(16 * i, 0, 1.7, h);
 }, 128, 128, { alphaTest: 0.32, side: T.DoubleSide }); for (const s of [-1, 1]) {
  const front = 18.75 * s, back = 19.62 * s, top = 19.24 * s, gy = H + 0.026, ty = H + 0.99;
  block(0, s * 19.19, 2.731, 0.94, 0, H, H + 1.12), quad([-1.33, gy, back], [1.33, gy, back], [1.33, ty, top], [-1.33, ty, top], 16777215, net, [0, 0, 3, 0, 3, 1, 0, 1]), quad([-1.33, ty, top], [1.33, ty, top], [1.33, ty, front], [-1.33, ty, front], 16777215, net, [0, 0, 3, 0, 3, 0.5, 0, 0.5]);
  for (const sign of [-1, 1]) {
   const x = sign * 1.33;
   quad([x, gy, front], [x, gy, back], [x, ty, top], [x, ty, front], 16777215, net), beam([x, gy, front], [x, gy, back], 0.039, pearl), beam([x, ty, front], [x, ty, top], 0.039, pearl), beam([x, ty, top], [x, gy, back], 0.028, pearl);
   const poleX = sign * 11.995; B(poleX, H + 0.36, front, 0.023, 0.676, 0.023, yellow), B(poleX - 0.082 * sign, H + 0.621, front, 0.167, 0.133, 0.017, 15120967);
  }
  beam([-1.33, gy, back], [1.33, gy, back], 0.033, pearl), beam([-1.33, ty, top], [1.33, ty, top], 0.033, pearl); for (const offset of [0, 0.468])
   beam([20.36, H + 1.706 + offset, s * 13.95], [26.34, H + 3.63 + offset, s * 13.95], 0.045, steel);
  for (let i = 0; i < 7; i++) {
   const x = 20.65 + i * 0.9, y = H + 1.22 + 0.291 * i; B(x, y + 0.502, s * 13.95, 0.042, 0.998, 0.042, steel); for (const aisle of [2.713, 8.13])
    floor(x - 0.432, s * aisle, 0.052, 0.55, y + 8e-3, 15712089);
  }
 }
 for (let row = 0; row < 7; row++) {
  const x = 20.65 + row * 0.9, y = H + 1.22 + row * 0.291; for (let group = -2; group <= 2; group++)
   for (let seat = -4; seat <= 4; seat++) {
    const z = group * 5.42 + seat * 0.529, index = Math.abs(312 * seat + 41 * group + 73 * row + 13 * seat * row + group * row) % 13, tone = [14886960, 12786994, 13313594, 14562616, 2516902, 551601, 2317462, 1860239, 1921165, 2848938, 3559278, 4287630, 2638164][index];
    B(x + 0.244, y + 0.335, z, 0.078, 0.386, 0.446, tone, 0, -0.139, 0, skin.dark), B(x + 0.01, y + 0.145, z, 0.466, 0.141, 0.446, tone, 0, 0, 0, skin.dark);
   }
 }
 skin.end();
 function update(player) {
  const near = player == null || Math.hypot(player.x + 23, player.z - 12) < 21;
  stair.detail.visible = near, skin.root.visible = !player || (player.y ?? 0) - parent.position.y > 14 && Math.hypot(player.x, player.z) < 85;
 }
 return { count: stair.count, guards, arrival: stair.arrival, metrics: skyMetrics(), update };
}
export { buildSkyField, skyPaint, stipple };
