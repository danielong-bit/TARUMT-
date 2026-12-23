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
// These four background blocks do not have a public doorway or a walk apron.
// Only seat the visible building and keep its facade pieces rigid. Do not add
// an invisible collision volume or flatten the hill outside the footprint.
function seatSkylineBase(a,{code,x,z,w,d,first,wall}){
 const anchor=[x,z], level=height(x,z);
 let low=level;
 for(const sign of [-1,1])for(const alongX of [true,false]){
  const n=Math.ceil((alongX?w:d)/.5);
  for(let i=0;i<=n;i++)low=Math.min(low,height(x+(alongX?i/n-.5:sign/2)*w,z+(alongX?sign/2:i/n-.5)*d));
 }
 const bottom=low-level-.2,top=.06;
 const base=a.box(x,(top+bottom)/2,z,w+.025,top-bottom,d+.025,wall);
 if(base?.isMesh)base.name="Hillside footing · "+code;
 for(const o of a.scene.children.slice(first))o.userData.gradeAnchor=anchor;
}
export { clearWindowBay, seatHillsideBlock, seatSkylineBase };
