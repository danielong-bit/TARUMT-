import { campusProfile as height } from "./campus-height.mjs";
function seatHillsideBlock(T, a, { code, x, z, w, d, first, apron, concrete, curb }) {
 const pieces = a.scene.children.slice(first), anchor = [x, z], level = height(x, z); for (const child of pieces) child.userData.gradeAnchor = anchor;
 const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], steps = code === "DK A" ? [-0.053, 0.24, 0.51, 0.757, 0.98, 1.2, 1.2] : [-0.053, 0.24, 0.51, 0.757, 0.757], rows = steps.length, positions = [], uv = [], idx = [];
 let low = level; for (let side = 0; side < 4; side++) {
  const [u, v] = corners[side], [du, dv] = corners[side + 1], n = Math.ceil((side % 2 ? d : w) / 0.54); for (let i = 0; i <= n; i++)
   for (let j = 0; j < rows; j++) {
    const dx = (u + (du - u) * i / n) * (w / 2 + steps[j]), dz = (v + (dv - v) * i / n) * (d / 2 + steps[j]), elev = height(x + dx, z + dz), k = positions.length / 3;
    low = Math.min(elev, low), positions.push(dx / apron.scale.x, -dz / apron.scale.y, elev - (j === rows - 1 ? 0.16 : 0)), uv.push(0.5 + dx / apron.scale.x, 0.5 - dz / apron.scale.y), i && j && idx.push(k - rows - 1, k - 1, k - rows, k - rows, k - 1, k);
   }
 }
 const g = new T.PlaneGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(positions, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.deleteAttribute("normal"), g.setIndex(idx), g.computeVertexNormals(), g.computeBoundingBox(), g.computeBoundingSphere(), apron.geometry = g, apron.userData.leaveUnchanged = !0;
 const bottom = low - level - 0.19, top = 0.24, slab = a.box(x, (bottom + top) / 2, z, w + 0.036, top - bottom, d + 0.036, concrete);
 slab.name = "Hillside footing \xB7 " + code, slab.userData.gradeAnchor = anchor;
 for (let y = 0.21; y > bottom + 0.17; y -= 0.825) { const course = a.box(x, y, z, w + 0.065, 0.041, d + 0.065, curb); course.userData.gradeAnchor = anchor; }
}
function clearWindowBay(x, z, f, side, d, sill) { const line = z + side * (d / 2 + 0.125); return height(x, z) + sill > 0.13 + Math.max(...[-1.1, 0, 1.1].map((t) => height(x + f + t, line))); }
export { clearWindowBay, seatHillsideBlock };
