import { S2, mid } from "./pack-util.mjs";
const POOL_CANOPY = Object.freeze({ eave: 3.58, rise: 2.62, halfSpan: 6.275, footX: 6.072, base: .284, frames: Object.freeze([-8.5, -6.94, -5.38, -3.82, -2.26, -.7, .86]), overhang: .38, westX: -13.546, westFeet: Object.freeze([-8.31, -4.51, -.7]) });
function drawPoolCanopy({ hard, rod, expose, lite = !1 }) {
 const { eave, rise, halfSpan: H, footX, base, frames, overhang, westX, westFeet } = POOL_CANOPY, R = (H * H + rise * rise) / (2 * rise), edge = Math.asin(H / R), n = lite ? 12 : 20, step = 2 * edge / n, z0 = frames[0] - overhang, z1 = frames.at(-1) + overhang, zm = mid(z0, z1), L = z1 - z0, steel = "#a4b2b9", pale = "#d6dee0", shadow = "#657d8d", blue = "#1e5389", dark = "#123d68";
 const pt = (z, i, d = 0) => { const a = i * step - edge; return [R * Math.sin(a), eave + rise - R * (1 - Math.cos(a)) - d, z]; };
 for (let j = 0; j < n; j++) {
  const [ax, ay] = pt(zm, j), [bx, by] = pt(zm, j + 1), tilt = Math.atan2(by - ay, bx - ax);
  hard(mid(ax, bx), mid(ay, by), zm, Math.hypot(bx - ax, by - ay) + .021, .087, L + j % 2 * .003, j % 2 ? "#bdc9ce" : "#c4cfd3", tilt);
  if (!lite) for (const t of [.25, .5, .75]) hard(ax + (bx - ax) * t, ay + (by - ay) * t + .041, zm, .031, .041, L - .008, steel, tilt);
 }
 for (let j = 0; j <= n; j++) { const [x, y] = pt(zm, j); hard(x, y - .084, zm, .077, .106, L + .012, j % 2 ? steel : shadow, edge - j * step); }
 frames.forEach((z, k) => {
  const end = !k || k === frames.length - 1;
  for (let i = 0; i < n; i++) {
   const a = pt(z, i, .148), b = pt(z, i + 1, .148), c = pt(z, i, .553), d = pt(z, i + 1, .553);
   rod(c, d, end ? .093 : .076, end ? pale : steel); end && rod(a, b, .079, pale); (end || !lite) && rod(i % 2 ? c : a, i % 2 ? b : d, .047, end ? steel : shadow);
  }
  for (const s of S2) {
   const x = s * footX, h = eave - .077;
   hard(x, mid(h, .07), z, .18, h - .07, .18, blue); hard(x, .212, z, base, .276, base, dark); hard(x, .395, z, .203, .09, .203, "#739eb8"); hard(x, h - .09, z, .46, .166, .225, shadow);
   rod([x, h - .86, z], pt(z, s < 0 ? 1 : n - 1, .55), .114, blue); expose(x, z, base, base);
  }
 });
 for (const s of S2) {
  const x = s * H;
  hard(x, eave - .075, zm, .135, .189, L + .081, pale); hard(x, eave - .213, zm, .097, .103, L + .013, shadow); hard(x + s * .115, eave - .11, zm, .11, .11, L + .081, shadow); hard(s * footX, eave - .499, zm, .177, .134, L - .444, dark);
  for (let k = 1; k < frames.length; k++) hard(s * footX, eave - .586, mid(frames[k - 1], frames[k]), .074, .04, 1.18, "#eef3f5");
 }
 const a = westX - .215, b = -footX - .044, c = -8.64, d = .074, w = b - a, dep = d - c, lz0 = frames[0] - .09, lz1 = westFeet.at(-1) + .09, sx = 11.61;
 hard(mid(a, b), 2.755, mid(c, d), w, .108, dep, "#e3e6de"); hard(-6.12, 2.556, mid(lz0, lz1), .14, .152, lz1 - lz0, shadow);
 for (const x of [a + .05, b - .05]) hard(x, 2.653, mid(c, d), .105, .153, dep + .014, shadow);
 for (const z of westFeet) hard(westX, 1.359, z, .153, 2.574, .153, blue), hard(westX, .198, z, base, .248, base, dark), hard(mid(a, b), 2.556, z, w - .061, .152, .118, steel), expose(westX, z, base, base);
 for (let j = 0; j <= 8; j++) hard(mid(a, b), 2.824, c + .044 + j * (dep - .088) / 8, w + .008, .038, .082, j % 2 ? pale : "#afc0c1");
 for (const s of S2) {
  const x = sx + s * 1.417; hard(x, 2.646, 0, .139, .144, 10.069, "#35675d");
  for (const z of [-4.8, 0, 4.8]) hard(x, 1.331, z, .119, 2.527, .116, "#36685d"), hard(x, .23, z, .22, .338, .22, "#617985"), rod([x, 2.25, z], [x - s * .642, 2.58, z], .081, "#628a78"), expose(x, z, .22, .22);
 }
 for (const z of [-4.8, 0, 4.8]) hard(sx, 2.538, z, 3.39, .116, .104, "#467565");
}
export { POOL_CANOPY, drawPoolCanopy };
