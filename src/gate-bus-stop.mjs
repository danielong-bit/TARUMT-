import { gateLocal } from "./campus-packs/campus-road-plan.mjs";
const publicGateStop = Object.freeze({ ref: "KL162", osm: 9465569674, start: 12.6, station: 19.3, end: 26 }), publicGateWalk = Object.freeze({ offset: 8.71, half: 1.02, top: 0.155, end: 28 }), seam = (u) => gateLocal(38, 12.97 - u);
function publicGateWalkPoint(q, t, lateral = 0) {
 if (t < 0) return gateLocal(38 + t, 12.97 - lateral - 0.045 * t); const to = q.at(t, publicGateWalk.offset + lateral); if (t >= 7) return to;
 const from = seam(lateral), base = q.at(0, publicGateWalk.offset + lateral), f = t / 7, keep = 1 - f * f * (3 - 2 * f);
 return [to[0] + (from[0] - base[0]) * keep, to[1] + (from[1] - base[1]) * keep];
}
function buildGateBusStop(T, a, q) {
 const { scene, block, sign } = a, W = publicGateWalk, mat = a.mat ?? ((name, color) => new T.MeshStandardMaterial({ name, color, roughness: 0.87 })), geo = a.box ? null : new T.BoxGeometry(), box = a.box ?? ((x, y, z, w, h, d, m, yaw2) => {
  const ob = new T.Mesh(geo, m); return ob.position.set(x, y, z), ob.scale.set(w, h, d), ob.rotation.y = yaw2, scene.add(ob), ob;
 }), pos = [], uv = [], idx = [], n = Math.ceil(W.end / 0.28), cols = 6; for (let i = -1; i <= n; i++) {
  const t2 = i < 0 ? -0.14 : i * W.end / n; for (let j = 0; j < cols; j++) {
   const flare = 0.98 * Math.max(0, Math.min(1, (t2 - 15) / 1.3, (24 - t2) / 1.3)), off = -W.half + (2 * W.half + flare) * j / (cols - 1), [x, z] = publicGateWalkPoint(q, t2, off);
   if (pos.push(x, W.top, z), uv.push(x / 2.4, z / 2.4), i >= 0 && j) { const v = (i + 1) * cols + j; idx.push(v - cols - 1, v - 1, v - cols, v - cols, v - 1, v); }
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals();
 const paving = new T.Mesh(g, mat("KL162 weathered footway", "#a3a095"));
 paving.name = "Gate 1 / KL162 footway and waiting apron", paving.userData.gradeSurface = !0, paving.receiveShadow = !0, scene.add(paving);
 const t = publicGateStop.station, [dx, dz] = q.dir(t), yaw = Math.atan2(-dz, dx), o = W.offset, steel = mat("KL162 galvanised frame", "#7b8282"), roof = mat("KL162 pale rain cover", "#c4cbc9"), seat = mat("KL162 bench", "#858780"), bin = mat("KL162 refuse bin", "#55655c"), b = (along, y, off, w, h, d, m) => {
  const [x, z] = q.at(t + along, o + off), ob = box(x, y, z, w, h, d, m, yaw); return ob.receiveShadow = !0, ob;
 }, solid = (along, off, w, d) => {
  const [x, z] = q.at(t + along, o + off); block(x, z, w, d, yaw);
 }; for (const u of [-1.18, 1.18])
  b(u, 1.22, 1.48, 0.095, 2.29, 0.095, steel), solid(u, 1.48, 0.12, 0.12);
 const cover = b(0, 2.4, 1.18, 2.86, 0.078, 1.41, roof); cover.rotation.x = 0.04, b(0, 2.32, 1.48, 2.58, 0.17, 0.1, steel), b(0, 0.68, 1.46, 1.84, 0.065, 0.37, seat), solid(0, 1.46, 1.84, 0.37);
 const benchGrade = q.at(t, o + 1.46); for (const u of [-0.68, 0.68]) b(u, 0.365, 1.46, 0.066, 0.58, 0.28, steel).userData.gradeAnchor = benchGrade;
 b(1.83, 0.45, 1.36, 0.35, 0.61, 0.34, bin), solid(1.83, 1.36, 0.35, 0.34), b(-1.79, 1.18, 1.34, 0.067, 2.05, 0.067, steel), solid(-1.79, 1.34, 0.085, 0.085), b(-1.79, 1.92, 1.34, 0.68, 0.31, 0.042, steel);
 // Sink the posts 10 cm into the sloping verge. The Lite terrain chord
 // sits as much as 6.4 cm below the survey height at the outer corners.
 const fence = mat("KL162 pale galvanized fence", "#929d9a");
 for (let j = 0; j <= 4; j++) b(-3.2 + 1.6 * j, 0.59, 2.1, 0.081, 1.38, 0.081, fence); for (let j = 0; j < 4; j++) {
  const u = -2.4 + 1.6 * j; for (const y of [0.27, 1.16]) b(u, y, 2.1, 1.58, 0.039, 0.037, fence); for (let k = -4; k <= 4; k++) b(u + k * 0.156, 0.716, 2.1, 0.016, 0.883, 0.018, fence);
  solid(u, 2.1, 1.6, 0.08);
 }
 const [sx, sz] = q.at(t - 1.79, o + 1.28), marker = sign?.("KL162", sx, 1.92, sz, 0.65, 0.274, { background: "#263e52", color: "#f3eee5", yaw });
 marker?.isObject3D && (marker.name = "Gate 1 / KL162 stop marker", a.present.add(marker));
}
export { buildGateBusStop, publicGateStop, publicGateWalk, publicGateWalkPoint };
