import { westSpans } from "./campus-packs/west-apron.mjs";
import { campusProfile as grade, RIMBA_RUN } from "./campus-height.mjs";
function fitWestShelters(a, { roof, concrete, steel }, map) {
 function line(label, start, finish, stations) {
  const [x, z] = map(...start), [u, v] = map(...finish), length = Math.hypot(u - x, v - z), yaw = Math.atan2(u - x, v - z), at = (s, offset = 0) => [x + (u - x) * s / length + Math.cos(yaw) * offset, z + (v - z) * s / length - Math.sin(yaw) * offset], fit = stations(length, (s) => grade(...at(s)));
  function span(s0, y0, s1, y1, first, last) {
   const pitch = Math.atan2(y1 - y0, s1 - s0);
   function beam(name, offset, height, width, depth, material) {
    const from = s0 - (first ? 0.32 : 0.025), to = s1 + (last ? 0.18 : 0.025), s = (from + to) * 0.5, [px, pz] = at(s, offset), local = y0 + (s - s0) * (y1 - y0) / (s1 - s0) - grade(px, pz), mesh = a.box(px, local + height, pz, width, depth, (to - from) / Math.cos(pitch), material, yaw);
    mesh && (mesh.rotation.set(-pitch, yaw, 0, "YXZ"), mesh.name = label + " / " + name);
   }
   beam("roof", 0, 3.08, 3.85, 0.18, roof), beam("soffit", 0, 2.95, 3.6, 0.11, concrete), beam("fascia", 1.67, 2.85, 0.137, 0.108, steel);
  }
  for (let k = 1; k < fit.length; k++) span(...fit[k - 1], ...fit[k], k === 1, k === fit.length - 1); for (let s = 0; s <= length; s += 4.1) {
   const t = s / length, px = x + (u - x) * t + Math.cos(yaw) * 1.67, pz = z + (v - z) * t - Math.sin(yaw) * 1.67, k = fit.findIndex(([end], i) => i && end >= s), [s0, y0] = fit[k - 1], [s1, y1] = fit[k], top = y0 + (s - s0) * (y1 - y0) / (s1 - s0) + 2.94 - grade(px, pz), post = a.box(px, (top - 0.1) * 0.5, pz, 0.23, top + 0.1, 0.23, steel);
   post && (post.name = label + " / upright"); const shoe = a.box(px, -0.015, pz, 0.26, 0.3, 0.26, concrete); shoe && (shoe.name = label + " / shoe"), a.block(px, pz, 0.26, 0.26);
  }
 }
 const low = grade(-120.36, RIMBA_RUN.south) - 0.032; line("CPUS north", ...westSpans[0], (l, h) => [[0, low], [8.2, h(8.2)], [16.4, h(16.4)], [l, h(l)]]); const corner = grade(...map(292, 570));
 line("DK south", ...westSpans[1], (l) => [[0, corner], [l, corner]]), line("DK return", ...westSpans[2], (l, h) => [[0, corner + 0.031], [1.34, corner + 0.031], [11, h(11)], [l, h(11)]]);
}
export { fitWestShelters };
