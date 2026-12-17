import { campusProfile } from "../campus-height.mjs";
import { fitVtarApron } from "./vtar-apron.mjs";
const VTAR_ORIGIN = Object.freeze([1289.5, 788.6, 0]), sand = "#d3b79b", cream = "#ded5be", soffit = "#b6ab96", trim = "#ad9683", stripe = "#51473f", metal = "#666a60", notGlass = "#303630", brick = "#815546", strokes = [
 [[0, 0.86, 0.13, 0.97], [0.13, 0.97, 0.27, 0.01], [0.27, 0.01, 0.82, 0.93], [0.82, 0.93, 0.96, 0.9]], [[0, 0.94, 1, 0.94], [0.5, 0.91, 0.5, 0]],
 [[0.03, 0, 0.49, 0.93], [0.49, 0.93, 0.98, 0], [0.2, 0.33, 0.8, 0.33]],
 [[0.1, 0.02, 0.1, 0.94], [0.1, 0.94, 0.69, 0.94], [0.69, 0.94, 0.91, 0.73], [0.91, 0.73, 0.69, 0.51], [0.1, 0.51, 0.69, 0.51], [0.45, 0.51, 0.96, 0]]
];
function rack(b, x, roof, z) {
 const steel = "#594e48"; for (const y of [0.13, 0.63, 1.13, 1.62]) b.put(x, roof + y, z, 4.88, 0.043, 0.063, steel);
 for (let i = 0; i < 6; i++) b.put(x + (i - 2.5) * 0.965, roof + 0.88, z, 0.047, 1.77, 0.067, steel); const tint = ["#a23830", "#29588b", "#29588b", "#29588b"]; strokes.forEach((letter, i) => {
  for (const [x0, y0, x1, y1] of letter) {
   const dx = (x1 - x0) * 0.9, dy = (y1 - y0) * 1.68; b.put(
    x + (i - 1.5) * 1.14 + (x1 + x0 - 1) * 0.9 / 2, roof + 0.05 + (y1 + y0) * 1.68 / 2, z + 0.073, Math.hypot(dx, dy) + 0.043, i === 0 ? 0.128 : 0.16, 0.092, tint[i], 0, 0, Math.atan2(dy, dx)
   );
  }
 });
}
function installVtarFrontage(T, a, kit) {
 const b = kit.local(...VTAR_ORIGIN); if (!a.highRelief) return vtarFrontage(b);
 const anchor = campusProfile(...b.point(0, 0)), datum = campusProfile(...b.point(0.5, 2.21)), rigid = kit.local(...VTAR_ORIGIN, datum - anchor, !0);
 fitVtarApron(T, a, b, datum), vtarFrontage(rigid, { floor: (u, v) => campusProfile(...b.point(u, v)) - datum });
}
function vtarFrontage(b, { floor } = {}) {
 floor || b.slab(0, 0.54, 34.06, 9.44, "#aea795", 0.079); const post = (x, z, top, diameter, hex, plinth = !1) => {
  const h = floor ? floor(x, z) + 0.046 : 0.03; plinth && b.cylinder(x, h + 0.065, z, 0.39, 0.174, 0.39, "#aca798"); const lower = h + (plinth ? 0.094 : 0);
  b.cylinder(x, (top + lower) / 2, z, diameter, top - lower, diameter, hex);
 };
 b.block(0, 0, 32.47, 6.41), b.block(-13.41, 7.84, 5.61, 9.27), b.put(0, 1.88, -0.06, 32.47, 3.76, 6.29, cream), b.put(-13.41, 1.81, 7.84, 5.61, 3.62, 9.27, cream), b.put(0, 3.83, 0, 32.82, 0.18, 6.68, stripe), b.put(0, 4.03, 0, 33.11, 0.23, 6.94, sand), b.put(-13.41, 3.66, 7.84, 5.96, 0.23, 9.32, sand), b.put(-13.41, 3.83, 7.84, 6.11, 0.1, 9.48, trim), b.put(0, 3.81, 3.478, 32.91, 0.19, 0.229, trim), b.put(0, 4.16, 3.49, 33.02, 0.076, 0.106, "#bea38a"), b.put(-8.28, 1.53, 3.209, 8.57, 2.74, 0.094, notGlass);
 for (const [x, w] of [[-11.05, 2.73], [-8.27, 2.74], [-5.47, 2.77]])
  b.pane(x, 1.53, 3.319, w, 2.72, 0.13, "#323b37");
 for (const x of [-12.58, -3.98]) post(x, 3.264, 3.3, 0.32, sand); b.put(-8.26, 0.17, 3.382, 8.83, 0.18, 0.264, "#c9beac"), b.put(0.5, 1.55, 3.236, 8.8, 2.99, 0.114, "#242b26");
 for (const x of [-2.37, 0.2, 2.77]) b.pane(x, 1.42, 3.315, 2.44, 2.6, 0.09, "#252d27"); b.put(6.02, 1.55, 3.259, 1.58, 2.97, 0.16, brick);
 for (const x of [8.31, 10.62]) b.pane(x, 1.55, 3.268, 2.18, 2.44, 0.117, "#353c39"); b.put(12.92, 1.53, 3.237, 1.83, 2.95, 0.13, brick), b.put(0.5, 3.36, 3.267, 10.18, 0.25, 0.4, soffit);
 const cx = 0.5, back = 3.44, front = 7.82, span = 11.72, high = 3.54, low = 3.31, theta = Math.atan2(high - low, front - back), panelTilt = (high - low) / Math.sin(theta);
 for (let i = 0; i < 9; i++) { const x = cx + (i - 4) * span / 9; b.put(x, (high + low) / 2 + 0.045, (front + back) / 2, span / 9 - 0.045, 0.07, panelTilt, "#d9cc9c", 0, theta); }
 for (let i = 0; i <= 9; i++) { const x = cx + (i / 9 - 0.5) * span; b.beam([x, high, back], [x, low, front], 0.093, metal); }
 for (let j = 0; j <= 4; j++) { const k = j * 0.25; b.put(cx, high + (low - high) * k, back + (front - back) * k, span + 0.14, 0.095, 0.083, metal); }
 b.put(cx, low - 0.06, front + 0.041, span + 0.19, 0.127, 0.108, "#a79d82"); for (const x of [-4.19, 5.19]) for (const z of [3.84, 7.119]) {
  const rear = z < 4, top = rear ? 3.517 : 3.344; b.block(x, z, 0.39, 0.39), post(x, z, top, rear ? 0.365 : 0.247, rear ? sand : metal, !0);
 }
 for (const x of [-4.19, 5.19]) b.beam([x, 2.94, 7.119], [x, 3.373, 6.57], 0.072, metal);
 if (rack(b, 0.49, 4.16, 3.11), !floor) for (const x of [-1.44, 2.44]) b.put(x, 0.094, 4.51, 0.075, 0.018, 1.25, "#b9a34e");
}
export { VTAR_ORIGIN, installVtarFrontage, vtarFrontage };
