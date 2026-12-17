function studioSurfaces(T, b, api, floor, yaw) {
 const colors = /* @__PURE__ */ new Map();
 function colour(ink) { return colors.has(ink) || colors.set(ink, new T.Color(ink)), colors.get(ink); }
 const anchor = b.point(0, 0), parts = [];
 function layer(key, root, finish = "paint") {
  const pos = [], inks = [], index = [], uv = [];
  function quad(a, d, e, f, ink, shade = 1) {
   const at = pos.length / 3, c = colour(ink); for (const [i, p] of [a, d, e, f].entries()) { const v = Array.isArray(shade) ? shade[i] : shade; pos.push(...p), inks.push(v * c.r, v * c.g, v * c.b); }
   index.push(at, at + 1, at + 2, at, at + 2, at + 3), finish === "samples" && uv.push(0, 0, 1, 0, 1, 1, 0, 1);
  }
  const vertical = [0.73, 0.73, 1, 1];
  function xy(x, y, z, w, h, c, t = vertical) { const u = w / 2, v = h / 2; quad([x - u, y - v, z], [x + u, y - v, z], [x + u, y + v, z], [x - u, y + v, z], c, t); }
  function yz(x, y, z, d, h, c, t = vertical) { const u = d / 2, v = h / 2; quad([x, y - v, z + u], [x, y - v, z - u], [x, y + v, z - u], [x, y + v, z + u], c, t); }
  function top(x, y, z, w, d, c, t = 1) { const u = w / 2, v = d / 2; quad([x - u, y, z + v], [x + u, y, z + v], [x + u, y, z - v], [x - u, y, z - v], c, t); }
  function box(x, y, z, w, h, d, c, base = !1) {
   top(x, y + h / 2, z, w, d, c), base && top(x, y - h / 2, z, w, d, c, 0.71); for (const s of [-1, 1])
    xy(x, y, z + s * d / 2, w, h, c), yz(x + s * w / 2, y, z, d, h, c);
  }
  function post(x, z, low, high, d, c) { const y = (low + high) / 2, h = high - low; for (const s of [-1, 1]) xy(x, y, z + s * d / 2, d, h, c), yz(x + s * d / 2, y, z, d, h, c); }
  return parts.push(() => {
   if (!pos.length || !root) return; const geo = new T.BufferGeometry();
   geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), geo.setAttribute("color", new T.Float32BufferAttribute(inks, 3)), uv.length && geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), geo.setIndex(index), geo.computeVertexNormals(), geo.computeBoundingBox(), geo.computeBoundingSphere();
   const opts = { name: "SE / " + key, vertexColors: !0, side: T.DoubleSide }, material = finish === "lamp" ? new T.MeshBasicMaterial(opts) : new T.MeshStandardMaterial({
    ...opts, roughness: 0.73, metalness: 0.04, ...finish === "samples" ? { map: samples(T) } : {}
   }), o = new T.Mesh(geo, material);
   o.name = "Campus / SE studios / " + key, o.userData.gradeAnchor = anchor, o.position.set(anchor[0], floor, anchor[1]), o.rotation.y = yaw, o.receiveShadow = finish !== "lamp", o.castShadow = key === "envelope", root.add(o);
  }), { quad, xy, yz, top, box, post };
 }
 return {
  shell: layer("envelope", api.scene), trim: layer("studio joinery", api.scene), display: layer("finish boards", api.scene, "samples"), lit: layer("occupied daylight", api.present, "lamp"),
  late: layer("weathered surfaces", api.after), finish: () => parts.forEach((done) => done())
 };
}
function samples(T) {
 const data = new Uint8Array(92160), sets = [
  ["dae2dd", "e6c18b", "be3b37", "e1a34e", "8cb1b2", "d6d3a3", "f0caa0", "c25f53", "bcbbb1", "deced9"],
  ["c2a57f", "684434", "ad8768", "805d4a", "d7b586", "857167", "5a4634", "b18867", "dabd93", "a3725a"],
  ["f1ece0", "deb79f", "bdbaae", "9d997c", "a5a280", "b37f52", "a79b9b", "796b70", "675c65", "6c7a80"]
 ].map((arr) => arr.map((hex) => parseInt(hex, 16))); for (let y = 0; y < 80; y++) for (let x = 0; x < 288; x++) {
  const bay = x / 96 | 0, col = x % 96 / 12 | 0, row = y / 10 | 0, j = (x + y * 288) * 4, trim = x % 96 < 4 || x % 96 > 91 || y < 5 || y > 74, seam = x % 12 === 0 || y % 10 === 0, stripe = bay === 0 && y >= 65, idx = bay === 2 ? Math.floor((7 - row) * 1.12 + 0.125 * col) : (row * 7 + col * 3) % 10, c = trim ? 2962234 : stripe ? x < 22 ? 12466472 : 9844006 : seam ? 4077361 : sets[bay][idx], grain = bay === 1 ? 0.086 * Math.sin(y * 2.7 + Math.sin(x * 0.5)) : 0, tint = trim || seam || stripe ? 1 : 1.026 - 0.013 * (y % 10) + grain;
  for (let k = 0; k < 3; k++) data[j + k] = Math.min(255, (c >> 16 - 8 * k & 255) * tint); data[j + 3] = 255;
 }
 const map = new T.DataTexture(data, 288, 80, T.RGBAFormat);
 return map.name = "Studio / selected finish chips", map.colorSpace = T.SRGBColorSpace, map.magFilter = T.LinearFilter, map.minFilter = T.LinearMipmapLinearFilter, map.generateMipmaps = !0, map.needsUpdate = !0, map;
}
export { studioSurfaces };
