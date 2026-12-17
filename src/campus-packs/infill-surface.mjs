function shadedGlazing(T) {
 const texels = new Uint8Array(81920); for (let y = 0; y < 128; y++) for (let x = 0; x < 160; x++) {
  const u = (x + 0.5) / 160, v = (y + 0.5) / 128, j = (y * 160 + x) * 4, sx = Math.min(u, 1 - u, Math.abs(u - 0.5)), sy = Math.min(v, 1 - v, Math.abs(v - 0.78)), reflected = 0.026 * Math.sin(v * 6.28 + u * 0.86) + 8e-3 * Math.sin(v * 24 + u * 6), ripple = 0.012 * Math.sin(1.62 * x + 5e-3 * y) * Math.min(1, v * 5);
  let m = (v < 0.78 ? 0.176 + 0.365 * v : 0.287 + 0.066 * Math.sin(y * 0.75)) + reflected + ripple + (u > 0.5 ? 9e-3 : -0.026);
  (sx < 0.025 || sy < 0.032) && (m = 0.074), (sx < 0.017 || sy < 0.022) && (m = 0.64), (sx < 8e-3 || sy < 0.011) && (m = 0.83), (v >= 0.955 || v < 0.015) && (m *= 0.49), u > 0.05 && u < 0.07 && v > 0.335 && v < 0.53 && (m = 0.82), texels[j] = Math.min(255, m * 244), texels[j + 1] = Math.min(255, m * 250), texels[j + 2] = Math.min(255, m * 255), texels[j + 3] = 255;
 }
 const map = new T.DataTexture(texels, 160, 128, T.RGBAFormat);
 return map.name = "Frame and glass / transom", map.generateMipmaps = !0, map.minFilter = T.LinearMipmapLinearFilter, map.magFilter = T.LinearFilter, map.anisotropy = 2, map.needsUpdate = !0, new T.MeshStandardMaterial({ name: "Infill / transom", roughness: 0.285, metalness: 0.075, map, emissive: 5927032, emissiveMap: map, emissiveIntensity: 0.18 });
}
function fernRosette(T, lite) {
 const xyz = [], uv = [], idx = [], colors = [], point = (x, y, z, t, shade) => {
  xyz.push(x, y, z), uv.push(0.5 + x * 0.8, 0.5 + z * 0.8); const q = shade * (0.58 + 0.44 * t); return colors.push(q * 0.94, q, Math.min(0.99, q * 0.79)), xyz.length / 3 - 1;
 }, leaves = lite ? 5 : 7, steps = lite ? 7 : 10; for (let i = 0; i < leaves; i++) {
  const a = i * 2.399964, s = Math.sin(a), c = Math.cos(a), height = 0.425 + 0.3 * (i % 3) / 2, length = 0.445 + 0.142 * Math.sin(1.12 * i + 0.1), position = (t, q = 0, drop = 0) => {
   const d = length * (0.16 * t + 0.84 * t * t), curve = Math.sin(Math.PI * t) * 0.08; return [d * c - (q + curve) * s, height * (1.84 * t - 1.03 * t * t) - drop, d * s + (q + curve) * c];
  }; let prev; for (let j2 = 0; j2 <= steps; j2++) {
   const t = j2 / steps, width = 47e-4 * (1 - 0.61 * t), p = point(...position(t, -width), t, 0.97), q = point(...position(t, width), t, 0.97);
   if (j2 && idx.push(prev, p, q, prev, q, prev + 1), prev = p, !(j2 < 2 || j2 === steps))
    for (const flip of [-1, 1]) {
     const w = flip * (0.12 * Math.sin(Math.PI * t) + 0.012), u = Math.min(1, t + 0.078), base = point(...position(t - 0.028), t, 0.8), ridge = point(...position(u * 0.52 + t * 0.48, w * 0.57, -0.012), u, 0.97), wing = point(...position(u, w, 0.022), t, 1), tail = point(...position(Math.min(1, t + 0.066)), t, 0.92);
     idx.push(base, ridge, wing, wing, ridge, tail);
    }
  }
  const j = point(...position(0.886, -0.026), 0.89, 1); point(...position(0.98), 1, 0.95), point(...position(0.886, 0.026), 0.89, 1), idx.push(j, j + 1, j + 2);
 }
 const geo = new T.BufferGeometry(), attr = (a, k) => new T.Float32BufferAttribute(a, k);
 return geo.setAttribute("position", attr(xyz, 3)), geo.setAttribute("uv", attr(uv, 2)), geo.setAttribute("color", attr(colors, 3)), geo.setIndex(idx), geo.computeVertexNormals(), geo.computeBoundingSphere(), geo;
}
export { fernRosette, shadedGlazing };
