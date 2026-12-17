function drawGateNotices(c, w, h) {
 const d = w / 2;
 c.fillStyle = "#353039", c.fillRect(0, 0, d, h), c.fillStyle = "#e5e0e4", c.fillRect(d, 0, d, h), c.textAlign = "center", c.textBaseline = "middle", c.fillStyle = "#f9f7f1", c.font = "bold 38px Arial, sans-serif", c.fillText("PARK AT YOUR", d * 0.5, h * 0.36, d * 0.92), c.fillText("OWN RISK", d * 0.5, h * 0.64, d * 0.92), c.fillStyle = "#3b343c", c.font = "bold 17px Arial, sans-serif", ["THIS IS A SMOKE FREE CAMPUS", "SMOKING AND VAPING", "ARE PROHIBITED"].forEach((line, i) => c.fillText(line, d * 1.5, h * (0.15 + i * 0.146), d * 0.94));
 for (const [i, x] of [d * 1.395, d * 1.605].entries()) {
  const y = h * 0.74, r = h * 0.137;
  c.strokeStyle = "#50474b", c.lineWidth = 3.5, c.beginPath(), c.moveTo(x - r * 0.6, y + r * 0.12), c.lineTo(x + r * 0.52, y + r * 0.12), c.stroke(), i ? c.strokeRect(x - r * 0.37, y + r * 0.09, r * 0.74, r * 0.43) : (c.beginPath(), c.moveTo(x + r * 0.26, y + r * 0.12), c.lineTo(x + r * 0.26, y + r * 0.36), c.stroke()), c.strokeStyle = "#a93744", c.lineWidth = 5, c.beginPath(), c.arc(x, y, r, 0, Math.PI * 2), c.stroke(), c.beginPath(), c.moveTo(x - r * 0.7, y - r * 0.7), c.lineTo(x + r * 0.7, y + r * 0.7), c.stroke();
 }
}
function buildGateNotices(T, texture, blender = !1) {
 const geometry = new T.BufferGeometry(), positions = [], uv = [], indices = [], y = 0.82, halfH = 0.2, n = 15, fallbackFront = (x) => 0.15 + 1.3064 * Math.sqrt(1 - (x / 1.55) ** 2) + 0.022, fitted = [[0.039, 1.303], [0.54, 1.288], [0.626, 1.187], [0.835, 1.066]], printZ = (x) => {
  if (!blender) return fallbackFront(x); const q = Math.abs(x), k = fitted.findIndex(([u]) => u >= q - 1e-8); if (k <= 0) return fitted[k === 0 ? 0 : fitted.length - 1][1];
  const [a, z] = fitted[k - 1], [b, Z] = fitted[k]; return z + (Z - z) * (q - a) / (b - a);
 }; for (const side of [-1, 1]) {
  const start = positions.length / 3, a = side < 0 ? -0.835 : 0.039, b = side < 0 ? -0.039 : 0.835; for (let i = 0; i <= n; i++) {
   const f = i / n, x = a + (b - a) * f, z = printZ(x); positions.push(x, y - halfH, z, x, y + halfH, z); const u = (side < 0 ? 0 : 0.5) + 0.5 * (6e-3 + 0.988 * f);
   if (uv.push(u, 0, u, 1), i) { const j = start + 2 * i; indices.push(j - 2, j, j - 1, j, j + 1, j - 1); }
  }
 }
 geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3)), geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), geometry.setIndex(indices), geometry.computeVertexNormals();
 const finish = new T.MeshStandardMaterial({ map: texture, roughness: 0.86, color: texture ? 16777215 : 11511977 }), signs = new T.Mesh(geometry, finish);
 return signs.name = "Gate 1 / road-facing parking and smoke-free notices", signs;
}
export { buildGateNotices, drawGateNotices };
