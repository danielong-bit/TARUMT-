const pale = "#e7e1da", chalk = "#eeece7", pearl = "#f7f1e9", zinc = "#859399", steel = "#566569", navy = "#284354", windowTone = "#4e6a72", red = "#a3483f";
function faculty(b, lite, raised = !1) {
 b.slab(0, 0, 13.35 * 2 + 0.56, 5.35 * 2 + 0.49, "#c4bcb0", 0.086); for (const s of [-1, 1]) {
  b.wall(s * (4.46 * 0.5 + 11.12 * 0.5), 2.04, 0, 11.12, 4.08, 5.35 * 2, pale), b.put(s * (4.46 / 2 - 0.03), 0.296, 0, 0.14, 0.425, 5.35 * 2, steel), b.put(s * (4.46 / 2 - 0.065), 1.49, -1.66, 0.079, 2.47, 2.34, navy), b.pane(s * (4.46 / 2 - 0.125), 1.49, -1.66, 0.069, 2.17, 2.069, windowTone);
  for (const z of [-0.541, -2.788]) b.put(s * (4.46 / 2 - 0.191), 1.43, z, 0.037, 2.14, 0.055, zinc); for (const z of [-3.652, 0, 3.652])
   b.pane(s * (13.35 + 0.065), 1.776, z, 0.131, 2.61, 2.662, windowTone), b.put(s * (13.35 + 0.124), 0.401, z, 0.16, 0.15, 2.718, pearl);
  for (const t of [-1, 1]) for (const i of [0, 1, 2]) {
   const x = s * (4.15 + i * 3.632); b.pane(x, 1.728, t * (5.35 + 0.036), 3.059, 2.573, 0.108, windowTone), b.put(x, 0.404, t * (5.35 + 0.157), 3.124, 0.133, 0.319, pearl);
   for (const dx of [-0.753, 0.753]) b.put(x + dx, 1.728, t * (5.35 + 0.118), 0.046, 2.578, 0.072, zinc); b.put(x, 2.381, t * (5.35 + 0.112), 3.085, 0.057, 0.064, zinc);
  }
 }
 b.put(0, 4.121, 0, 26.89, 0.441, 10.937, pale), b.put(-8.275, 3.912, 5.498, 9.881, 1.224, 0.204, pale), b.word("FAKULTI PERAKAUNAN, KEWANGAN DAN PERNIAGAAN|FACULTY OF ACCOUNTANCY, FINANCE AND BUSINESS", -8.275, 3.914, 5.609, 9.512, 0.918, pale, navy, 0, "faculty"), b.put(0, 3.651, 5.35 + 0.171, 6.627, 0.877, 0.271, red), b.word("FAFB     /     SA", 0, 3.671, 5.35 + 0.324, 4.716, 0.586, red, chalk), b.put(0, 3.998, 0, 4.46 - 0.072, 0.184, 10.69, pale);
 for (const z of [-3.876, -1.31, 1.31, 3.876])
  b.put(0, 3.87, z, 0.875, 0.044, 0.88, "#c5c1b9"), b.put(0, 3.836, z, 0.821, 0.052, 0.816, "#fff9dc");
 raised || b.slab(0.19, 7.089, 9.32, 3.42, "#d6c9b9", 0.108); for (const [z, width, depth, y] of [[8.794, 10.095, 7.39, 4.906], [8.808, 10.022, 7.313, 4.744]])
  b.put(0.375, y, z, width, 0.248, depth, y > 4.8 ? zinc : chalk);
 b.put(0.375, 4.957, 12.512, 10.169, 0.51, 0.256, "#a7aba8"), b.put(0.375, 4.66, 12.558, 10.169, 0.083, 0.268, navy); for (const s of [-1, 1]) {
  b.put(0.375 + s * 4.994, 4.958, 8.798, 0.213, 0.49, 7.415, "#b9b9b0");
  for (const z of [5.823, 9.13]) { const x = 0.375 + s * 4.48; b.wall(x, 2.399, z, 0.449, 4.706, 0.55, pearl), b.put(x, 0.244, z, 0.479, 0.333, 0.592, "#aca293"); }
 }
 if (!lite) for (let i = 0; i < 59; i++) b.put(-4.51 + i * 0.168, 4.955, 12.645, 0.028, 0.405, 0.019, "#7f898c"); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) {
  const x = -3.46 + i * 1.93, z = 6.118 + k * 2.656; b.cylinder(x, 4.593, z, 0.241, 0.068, 0.241, zinc), b.cylinder(x, 4.55, z, 0.187, 0.023, 0.187, "#fff4ce");
 }
 if (!raised) {
  for (const z of [6.124, 7.996]) {
   b.block((-11.57 + -4.674) / 2, z, -4.674 - -11.57, 0.102);
   for (let j = 0; j <= 6; j++) { const k = j / 6, x = -11.57 + (-4.674 - -11.57) * k; b.put(x, 0.572 + k * 0.071, z, 0.055, 1.071 + k * 0.142, 0.052, zinc); }
   for (const y of [0.427, 0.75, 1.097]) b.beam([-11.57, y, z], [-4.674, y + 0.151, z], 0.047, zinc); b.put((-11.57 + -4.674) * 0.5, 0.121, z, -4.674 - -11.57, 0.158, 0.142, "#d0c3af", 0, 0, 0.0181);
  }
  b.slab(-8.124, 7.061, 7.036, 1.84, "#cdc6bd", 0.103);
 }
 const floors = 6, level = 3.053, base = 4.259, top = base + level * floors; b.put(0, base + level * floors * 0.5, 0, 13.35 * 2 - 0.071, level * floors, 5.35 * 2 - 0.059, pale);
 for (let i = 0; i < floors; i++) {
  const y = base + i * level + 1.55; for (const side of [-1, 1]) {
   for (const c of [-11.271, -7.681, -4.085, 0, 4.103, 7.681, 11.271]) {
    const t = Math.abs(c) < 0.1, col = t ? "#44656c" : i % 2 ? "#5a777d" : windowTone;
    if (b.pane(c, y, side * (5.35 + 0.016), t ? 3.154 : 1.718, 1.994, 0.159, col), b.put(c, y - 1.084, side * (5.35 + 0.088), t ? 3.475 : 1.87, 0.131, 0.235, chalk), !lite) for (const dx of [-0.63, 0.63]) b.put(c + dx, y, side * (5.35 + 0.114), 0.051, 1.969, 0.1, pearl);
   }
   for (const k of [-3.344, 0, 3.344])
    b.pane(side * (13.35 + 0.07), y, k, 0.161, 1.966, 1.307, coloured(i, k)), b.put(side * (13.35 + 0.129), y - 1.069, k, 0.236, 0.11, 1.502, chalk);
  }
 }
 for (const s of [-1, 1])
  b.put(s * 2.242, (top + 4.11) * 0.5, 5.35 + 0.152, 0.324, top - 3.75, 0.376, pearl), b.put(s * 12.833, (top + 4.23) * 0.5, 5.35 + 0.054, 0.395, top - 4.18, 0.294, pearl), b.put(0, top + 0.14, s * 5.35, 27.086, 0.643, 0.268, chalk);
 b.put(0, top - 0.028, 0, 27.2, 0.409, 11.01, "#a5a7a6"), b.put(0.45, top + 0.945, -0.537, 5.41, 1.73, 3.74, "#b4b4b0");
 for (let j = 0; j < 3; j++) b.put(-0.671 + j * 1.12, top + 1.26, 1.459, 0.941, 0.677, 0.282, zinc);
}
const coloured = (i, k) => k === 0 && i % 2 ? "#586363" : "#3a565f";
export { faculty };
