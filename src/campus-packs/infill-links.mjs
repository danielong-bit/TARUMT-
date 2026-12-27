import { PI, S2, mid, putAll } from "./pack-util.mjs";
const shell = "#cbc7be", edge = "#8c9390", steel = "#687573", roof = "#a7aaac", base = "#e0dacc";
const COURT_NODES = { sc: [1563.1, 502.9], west: [1563.1, 537], sb: [1544.56, 549.36], garden: [1604, 560], sa: [1617.8, 576], east: [1662, 560], model: [1683, 548], se: [1715.68, 534.06], sg: [1684, 587.2] };
const LINKS = [["sc", "west"], ["west", "sb"], ["west", "garden"], ["garden", "sa"], ["garden", "east"], ["east", "model"], ["model", "se"], ["east", "sg"]];
function roofSolar(b, code, w, y = 0) {
 const p = code === "SC" ? .117 : .082, by = code === "SC" ? 2.89 : code === "SB" ? 3.61 : 3.04, dp = code === "SB" ? 4.28 : 3.94, sp = w * .389;
 for (const s of S2) for (const sd of S2) {
  const x = sd * (sp * .5 + .907); b.put(x, y + .153, s * by, sp, .116, dp, "#355366", 0, s * p);
  for (const k of S2) { const dv = k * dp * .5; b.put(x, y + .232 - dv * p, s * (by + dv), sp, .069, .066, "#93a4af"); }
  for (let j = 0; j <= 6; j++) b.put(x + sp * (j / 6 - .5), y + .237, s * by, .079, .052, dp + .02, "#a1a7ac", 0, s * p);
 }
}
function installLinks(kit) {
 LINKS.forEach(([a0, b0], i) => {
  const A = COURT_NODES[a0], B = COURT_NODES[b0], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) * .34;
  const b = kit.local(mid(A[0], B[0]), mid(A[1], B[1]), Math.atan2(dx, dz)), h = 2.909 + .023 * i;
  b.slab(0, 0, 2.715, L + .539, "#a69b8b", .073 + .0019 * i);
  for (const sd of S2) {
   putAll(b.put, [[sd * .733, h, 0, 1.526, .103, L + .534, roof, 0, 0, -sd * .144], [sd * 1.46, h - .147, 0, .103, .151, L + .566, edge], [sd * 1.125, h - .196, 0, .084, .147, L + .521, shell]]);
   for (let j = 0, n = Math.max(1, Math.round((L - 2.05) / 4.145)); j < n; j++) {
    const z = L * ((j + .5) / n - .5); b.wall(sd * 1.127, (h - .182) * .5, z, .092, h - .182, .092, steel); b.put(sd * 1.127, .231, z, .166, .306, .166, base);
    sd === 1 && (b.put(0, h - .27, z, 2.396, .113, .134, shell), b.put(0, h - .331, z, .79, .046, .119, "#f6f1db"));
   }
  }
  b.put(0, h + .124, 0, .139, .074, L + .576, "#bfc3c0");
 });
 for (const key of ["west", "east", "garden", "model"]) {
  const b = kit.local(...COURT_NODES[key]);
  b.slab(0, 0, 3.38, 3.38, "#ada395", .099); b.put(0, 3.218, 0, 3.57, .127, 3.57, roof); b.roof(0, 3.267, 0, 3.582, .41, 3.582, edge);
 }
}
const arc = [[1678, 618], [1695.5, 615.6], [1712.2, 604.5], [1728.2, 593.8], [1742.8, 578.4]];
function lectureArc(kit, zones) {
 let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
 for (let i = 1; i < arc.length; i++) {
  const [a, z] = arc[i - 1], [c, d] = arc[i], L = Math.hypot(c - a, d - z) * .34, b = kit.local(mid(a, c), mid(z, d), Math.atan2(z - d, c - a)), dp = 11.32;
  b.slab(0, -.27, L + 2.24, dp + 2.617, "#b1aca0", .079 + i * .006); b.wall(0, 3.421, .436, L + 1.932, 6.751, dp - .78, "#b3b1ab");
  putAll(b.put, [[0, 6.89, 0, L + 2.357, .346, dp + .95, shell], [0, 7.114 + i * .024, 0, L + 2.371, .178, dp + 1.442, roof, 0, .055], [0, 6.919, -6.41, L + 2.377, .42, .18, edge], [0, 6.757, 6.392, L + 2.377, .42, .18, edge], [0, 3.152, -5.63, L + 2.47, .197, 1.774, "#e6ded1"], [0, 3.009, -6.494, L + 2.55, .104, .116, "#586a6f"]]);
  for (const k of S2) {
   const u = k * L * .258;
   b.pane(u, 4.927, -4.869, L * .359, 1.206, .117, "#495963"); b.pane(u, 4.56, 5.765, L * .364, 1.82, .174, "#616b70");
   b.put(u, 3.306, 5.806, L * .475, .167, .259, base); b.put(u, 5.772, -4.936, L * .444, .135, .438, base);
   !(i === 1 && k < 0 || i === 4 && k > 0) && (b.pane(u, 1.391, -4.924, 1.973, 2.521, .103, "#485658"), b.put(u, 1.391, -5, .076, 2.55, .088, base));
  }
  const p = b.point(L * .359, 5.087); x0 = Math.min(x0, p[0] - 9); x1 = Math.max(x1, p[0] + 8); z0 = Math.min(z0, p[1] - 10); z1 = Math.max(z1, p[1] + 4);
  i === 2 && b.word("SG    /    LECTURE HALLS", 0, 3.947, -4.922, 5.19, .767, "#355056", "#e1dccc", PI);
 }
 zones.push({ id: "east-sg", displayName: "Lecture Halls  \xB7  SG", status: "map-only", bounds: [x0, z0, x1, z1] });
}
export { COURT_NODES, LINKS, installLinks, lectureArc, roofSolar };
