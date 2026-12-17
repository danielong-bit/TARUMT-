const shell = "#cbc7be", edge = "#8c9390", steel = "#687573", roof = "#a7aaac", base = "#e0dacc", tile = "#a69b8b", COURT_NODES = {
 sc: [1563.1, 502.9], west: [1563.1, 537], sb: [1544.56, 549.36], garden: [1604, 560], sa: [1617.8, 576], east: [1662, 560], model: [1683, 548], se: [1715.68, 534.06], sg: [1684, 587.2]
}, LINKS = [["sc", "west"], ["west", "sb"], ["west", "garden"], ["garden", "sa"], ["garden", "east"], ["east", "model"], ["model", "se"], ["east", "sg"]];
function roofSolar(b, code, w, y = 0) {
 const pitch = code === "SC" ? 0.117 : 0.082, bay = code === "SC" ? 2.89 : code === "SB" ? 3.61 : 3.04, depth = code === "SB" ? 4.28 : 3.94; for (const s of [-1, 1]) for (const side of [-1, 1]) {
  const span = w * 0.389, x = side * (span * 0.5 + 0.907); b.put(x, y + 0.153, s * bay, span, 0.116, depth, "#355366", 0, s * pitch);
  for (const k of [-1, 1]) { const dv = k * depth * 0.5; b.put(x, y + 0.232 - dv * pitch, s * (bay + dv), span, 0.069, 0.066, "#93a4af"); }
  for (let j = 0; j <= 6; j++) b.put(x + span * (j / 6 - 0.5), y + 0.237, s * bay, 0.079, 0.052, depth + 0.02, "#a1a7ac", 0, s * pitch);
 }
}
function link(kit, A, B, index) {
 const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) * 0.34, b = kit.local((A[0] + B[0]) * 0.5, (A[1] + B[1]) * 0.5, Math.atan2(dx, dz)), h = 2.909 + 0.023 * index;
 b.slab(0, 0, 2.715, L + 0.539, tile, 0.073 + 19e-4 * index); for (const side of [-1, 1]) {
  b.put(side * 0.733, h, 0, 1.526, 0.103, L + 0.534, roof, 0, 0, -side * 0.144), b.put(side * 1.46, h - 0.147, 0, 0.103, 0.151, L + 0.566, edge), b.put(side * 1.125, h - 0.196, 0, 0.084, 0.147, L + 0.521, shell);
  const n = Math.max(1, Math.round((L - 2.05) / 4.145)); for (let j = 0; j < n; j++) {
   const z = L * ((j + 0.5) / n - 0.5);
   b.wall(side * 1.127, (h - 0.182) * 0.5, z, 0.092, h - 0.182, 0.092, steel), b.put(side * 1.127, 0.231, z, 0.166, 0.306, 0.166, base), side === 1 && (b.put(0, h - 0.27, z, 2.396, 0.113, 0.134, shell), b.put(0, h - 0.331, z, 0.79, 0.046, 0.119, "#f6f1db"));
  }
 }
 b.put(0, h + 0.124, 0, 0.139, 0.074, L + 0.576, "#bfc3c0");
}
function installLinks(kit) {
 LINKS.forEach(([a, b], i) => link(kit, COURT_NODES[a], COURT_NODES[b], i)); for (const key of ["west", "east", "garden", "model"]) {
  const b = kit.local(...COURT_NODES[key]); b.slab(0, 0, 3.38, 3.38, "#ada395", 0.099), b.put(0, 3.218, 0, 3.57, 0.127, 3.57, roof), b.roof(0, 3.267, 0, 3.582, 0.41, 3.582, edge);
 }
}
const arc = [[1678, 618], [1695.5, 615.6], [1712.2, 604.5], [1728.2, 593.8], [1742.8, 578.4]];
function lectureArc(kit, zones, map) {
 let x0 = 1 / 0, z0 = 1 / 0, x1 = -1 / 0, z1 = -1 / 0; for (let i = 1; i < arc.length; i++) {
  const [a, z] = arc[i - 1], [c, d] = arc[i], L = Math.hypot(c - a, d - z) * 0.34, t = Math.atan2(z - d, c - a), b = kit.local((a + c) * 0.5, (z + d) * 0.5, t), depth = 11.32;
  b.slab(0, -0.27, L + 2.24, depth + 2.617, "#b1aca0", 0.079 + i * 6e-3), b.wall(0, 3.421, 0.436, L + 1.932, 6.751, depth - 0.78, "#b3b1ab"), b.put(0, 6.89, 0, L + 2.357, 0.346, depth + 0.95, shell), b.put(0, 7.114 + i * 0.024, 0, L + 2.371, 0.178, depth + 1.442, roof, 0, 0.055), b.put(0, 6.919, -6.41, L + 2.377, 0.42, 0.18, edge), b.put(0, 6.757, 6.392, L + 2.377, 0.42, 0.18, edge), b.put(0, 3.152, -5.63, L + 2.47, 0.197, 1.774, "#e6ded1"), b.put(0, 3.009, -6.494, L + 2.55, 0.104, 0.116, "#586a6f");
  for (const k of [-1, 1]) {
   const u = k * L * 0.258;
   b.pane(u, 4.927, -4.869, L * 0.359, 1.206, 0.117, "#495963"), b.pane(u, 4.56, 5.765, L * 0.364, 1.82, 0.174, "#616b70"), b.put(u, 3.306, 5.806, L * 0.475, 0.167, 0.259, base), b.put(u, 5.772, -4.936, L * 0.444, 0.135, 0.438, base), !(i === 1 && k < 0 || i === 4 && k > 0) && (b.pane(u, 1.391, -4.924, 1.973, 2.521, 0.103, "#485658"), b.put(u, 1.391, -5, 0.076, 2.55, 0.088, base));
  }
  const p = b.point(L * 0.359, 5.087);
  x0 = Math.min(x0, p[0] - 9), x1 = Math.max(x1, p[0] + 8), z0 = Math.min(z0, p[1] - 10), z1 = Math.max(z1, p[1] + 4), i === 2 && b.word("SG    /    LECTURE HALLS", 0, 3.947, -4.922, 5.19, 0.767, "#355056", "#e1dccc", Math.PI);
 }
 zones.push({ id: "east-sg", displayName: "Lecture Halls  \xB7  SG", status: "map-only", bounds: [x0, z0, x1, z1] });
}
export { COURT_NODES, LINKS, installLinks, lectureArc, roofSolar };
