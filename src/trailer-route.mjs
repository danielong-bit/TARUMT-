import { gateAngle, gatePoint } from "./gate-alignment.mjs";
const tracks = [
 [[0, -21.93, 77.2, -0.074, 0.055], [2, -22.68, 73, -0.136, 0.061], [4.9, -23.63, 66.7, -0.171, 0.085], [7.6, -23.85, 60.6, -0.235, 0.112]],
 [[7.6, 7.81, 29.72, -0.625, 0.135], [9.35, 10.68, 28.12, -0.495, 0.118], [11.48, 13.55, 25.71, -0.29, 0.086]],
 [[11.48, 1.17, 27.6, 0.083, 0.05], [13.6, 1.17, 23.2, 0.1, 0.14], [16.4, 1.25, 17.6, 0.126, 0.2], [20, 1.55, 10.7, 0.23, 0.174]]
], cubic = (a, b, c, d, t) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
function framePose(sec) {
 const t = Math.min(20, Math.max(0, sec)), cut = t < 7.6 ? 0 : t < 11.48 ? 1 : 2, q = tracks[cut]; let i = q.findIndex((k, j) => j + 1 < q.length && t >= k[0] && t < q[j + 1][0]);
 i < 0 && (i = q.length - 2);
 const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)], f = (t - b[0]) / (c[0] - b[0]), [x, z, yaw, pitch] = b.slice(1).map((_, j) => cubic(a[j + 1], b[j + 1], c[j + 1], d[j + 1], f)), z1 = Math.max(0, Math.min(1, (t - 5.2) / 1.2)), phase = z1 * z1 * (3 - 2 * z1), pos = cut === 0 ? gatePoint(x, z) : [x, z];
 return { x: pos[0], z: pos[1], yaw: cut === 0 ? yaw + gateAngle : yaw, pitch, cut, phase, height: 1.68 + 0.01 * Math.sin(t * 12.1), roll: 17e-4 * Math.sin(t * 6.05) };
}
export { framePose };
