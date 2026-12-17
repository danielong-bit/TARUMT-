import { campusProfile as grade, RIMBA_RUN } from "./campus-height.mjs";
function rimbaWalk(T, a, { roof, concrete, steel }) {
 const { north, south } = RIMBA_RUN, h0 = grade(-120.36, north), h1 = grade(-120.36, south), level = (z) => h0 + (h1 - h0) * Math.min(1, Math.max(0, (z - north) / (south - north)));
 function piece(from, to, clearance, width, depth, material) {
  from === 1.7 && (from -= 0.15); const z = (from + to) * 0.5, dy = level(to) - level(from), beam = a.box(
   -120.36, (level(from) + level(to)) * 0.5 - grade(-120.36, z) + clearance, z, width, depth, Math.hypot(to - from, dy) + 0.038, material
  ); beam.rotation.x = -Math.atan2(dy, to - from), beam.name = "Rimba walk / " + (material === roof ? "roof" : "soffit");
 }
 for (const [from, to] of [[1.7, north], [north, south], [south, 25.5]])
  piece(from, to, 3.08, 3.85, 0.18, roof), piece(from, to, 2.95, 3.6, 0.11, concrete);
 for (let j = 0; j <= 25.5 - 1.7; j += 4.1) {
  const z = 1.7 + j, p = -120.36 + 1.67, height = level(z) + 2.98 - grade(p, z), post = a.box(p, (height - 0.108) / 2, z, 0.23, height + 0.108, 0.23, steel);
  post.name = "Rimba walk / post", a.block(p, z, 0.26, 0.26);
 }
 const pos = [], uv = [], idx = [], colors = [], left = -121.54, right = -119.39, xs = [left, -121.28, -121, -120.72, -120.46, -120.23, -120.06, -120, -119.94, -119.88, -119.82, -119.75, -119.65, right], cols = xs.length - 1, row = (z) => {
  for (let i = 0; i <= cols; i++) {
   const k = pos.length / 3; pos.push(xs[i], 0.013, z), uv.push((xs[i] - left) / (right - left), (z - 1.7) / 2.06); const l = i === 0 || i === cols ? 0.224 : 0.385;
   colors.push(l, l * 0.974, l * 0.862), k > cols && i && idx.push(k - cols - 2, k - 1, k, k, k - cols - 1, k - cols - 2);
  }
 }; for (const [from, to, n] of [[1.7, north, 24], [north, 19.1, 6], [19.1, 23.1, 40], [23.1, south, 6], [south, 25.5, 8]])
  for (let i = 0; i < n; i++) row(from + (to - from) * i / n);
 row(25.5); const center = (z) => -114.25 + 0.42 * Math.sin((z - 18.63) * 1.161); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
  const z0 = 18.72 + 0.47 * i, z1 = z0 + 0.441, x2 = center((z0 + z1) * 0.5) + s * 0.321, top = (i + s + 2) % 3 === 0 ? 0.584 : 0.514; for (let j = 0; j < 5; j++) for (const dir of [-1, 1]) {
   const k = pos.length / 3;
   pos.push(x2 + 0.301 * dir, 0.027, z0 + (z1 - z0) * j / 4), colors.push(top, top * 0.96, top * 0.84), uv.push((dir + 1) / 2, j / 4), j && dir === 1 && idx.push(k - 3, k - 1, k, k, k - 2, k - 3);
  }
 }
 const geometry = new T.BufferGeometry();
 geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), geometry.setIndex(idx), geometry.computeVertexNormals(), geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
 const path = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: !0, roughness: 0.88 }));
 path.userData.gradeSurface = !0, path.receiveShadow = !0, path.name = "Rimba walk / paving", a.scene.add(path);
}
export { rimbaWalk };
