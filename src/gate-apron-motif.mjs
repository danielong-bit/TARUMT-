const near = [[0, 0], [0.9, 0.021], [1.45, 0.068], [1.96, 0.121], [2.35, 0.181]], far = [[2.51, 0.811], [2.39, 0.879], [1.84, 0.936], [0.86, 0.98], [0, 1]], arenaEdge = [
 ...near, [2.48, 0.235], [1.47, 0.247], [2.51, 0.34], [1.51, 0.363], [2.54, 0.472], [1.56, 0.493], [2.55, 0.625], [1.54, 0.642], ...far
], westEdge = [
 ...near, [2.49, 0.306], [1.48, 0.322], [2.52, 0.431], [1.53, 0.454], [2.54, 0.582], [1.54, 0.601], [2.54, 0.701], [1.57, 0.724], ...far
];
function buildGateApronMotif(T, material, gx, gz) {
 const skin = new T.BufferGeometry(), outline = [...arenaEdge, ...westEdge.slice(1, -1).reverse().map(([x, t]) => [-x, t])].map(([x, t]) => [x, 4.45 + 9.25 * t]);
 skin.setAttribute("position", new T.Float32BufferAttribute(outline.flatMap(([x, z]) => [x, 0.103, z]), 3)), skin.setAttribute("uv", new T.Float32BufferAttribute(outline.flatMap(([x, z]) => [(x + 2.62) / 5.24, (z - 4.45) / 9.25]), 2));
 const top = T.ShapeUtils.triangulateShape(outline.map(([x, z]) => new T.Vector2(x, z)), []).map(([a, b, c]) => {
  const P = outline[a], Q = outline[b], R = outline[c]; return (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]) > 0 ? [a, c, b] : [a, b, c];
 }); skin.setIndex(top.flat()), skin.computeVertexNormals(); const motif = new T.Mesh(skin, material);
 return motif.position.set(gx, 0, gz), motif.name = "Gate 1 / angular pale apron paving", motif.receiveShadow = !0, motif.userData.gradeSurface = !0, motif;
}
export { buildGateApronMotif };
