import { campusProfile } from "../campus-height.mjs";
const wings = /* @__PURE__ */ new Set([462.9, 570.5, 980.9, 1028, 1034.4, 1070.2, 841.4, 123.6, 118.9, 254.4, 297.9, 1131]), halls = /* @__PURE__ */ new Set([
 1021.1, 648.4, 696.4, 645, 700,
 // paired exterior footprints: DK W/X and DK Z/Y
 1150.2, 1219, 1275.3
 // the three paired halls on the southeast slope
]);
function drawRim(T, a, base, theta, w, d, W, D, color, top, height, label) {
 const cy = top - 0.052, [cx, cz] = base.point(0, 0), deck = a.box(cx, cy, cz, W, 0.104, D, a.mat("Infill slab", color), theta); if (!deck?.isMesh) return;
 const g = new T.BoxGeometry(), pos = [], uv = [], idx = [];
 function corner([x, z, y], offset) { pos.push(x / W, (y + offset - cy) / 0.104, z / D), uv.push((x + W / 2) / W, (z + D / 2) / D); }
 const ix = w / 2 - 0.046, iz = d / 2 - 0.046, corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let edge = 0; edge < 4; edge++) {
  let flat = function(i, j) {
   if (length * (j - i) / n > 3.1) return !1; const A = rings[i], B = rings[j], twist = Math.abs(A[0][2] - A[1][2] - B[0][2] + B[1][2]) * 0.25;
   for (let k = i + 1; k < j; k++) for (let side = 0; side < 2; side++) {
    const y = A[side][2] + (B[side][2] - A[side][2]) * (k - i) / (j - i); if (Math.abs(y - rings[k][side][2]) + twist > 35e-4) return !1;
   }
   return !0;
  }; const [x, z] = corners[edge], [X, Z] = corners[(edge + 1) % 4], length = edge % 2 ? D : W, n = Math.ceil(length / 0.39), rings = [], at = (x2, z2) => [x2, z2, height(x2, z2)];
  for (let i = 0; i <= n; i++) { const u = x + (X - x) * i / n, v = z + (Z - z) * i / n; rings.push([at(u * W / 2, v * D / 2), at(u * ix, v * iz)]); }
  for (let i = 0; ; ) {
   const [outer, inner] = rings[i], p = pos.length / 3;
   if (corner(outer, 0.037), corner(inner, 0.037), corner(outer, -0.142), corner(outer, 0.037), i && idx.push(p - 4, p, p + 1, p - 4, p + 1, p - 3, p - 2, p + 2, p + 3, p - 2, p + 3, p - 1), i === n) break;
   let next = i + 1; for (; next < n && flat(i, next + 1); ) next++; i = next;
  }
 }
 g.clearGroups(), g.setIndex(idx), g.deleteAttribute("normal"), g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.computeVertexNormals(), g.computeBoundingBox(), g.computeBoundingSphere(), deck.geometry = g, deck.name = "North plinth / " + label, deck.userData.leaveUnchanged = !0;
}
function skirt(b, w, d, depth, datum, height) {
 const y = -depth / 2; b.put(0, y, 0, w + 0.031, depth + 0.06, d + 0.031, "#8f8777"), b.put(0, 0.038, 0, w + 0.19, 0.15, d + 0.19, "#bebbb0"); const rows = Math.floor((depth - 0.24) / 1.05);
 for (let i = 1; i <= rows; i++) b.put(0, -1.05 * i, 0, w + 0.083, 0.046, d + 0.083, "#686a61"); const panels = (span, face, swapped) => {
  const n = Math.ceil(span / 4.5); for (let j = 0; j <= n; j++) for (const sign of [-1, 1]) {
   const s = (span - 0.19) * (j / n - 0.5), v = (face / 2 + 0.053) * sign, x = swapped ? v : s, z = swapped ? s : v; datum - height(x, z) > 0.65 && b.put(x, y, z, 0.113, depth, 0.113, "#aaa391");
  }
 }; panels(w, d, !1), panels(d, w, !0);
}
function onNorthApron(T, a, kit, row, isHall = !1) {
 const [label, x, z, theta, w, d] = row; if (!(isHall ? halls : wings).has(x)) return kit.local(x, z, theta); if (!a.highRelief || !T) return { ...kit.local(x, z, theta), compactAc: !0 };
 const normal = kit.local(x, z, theta), height = (s, t) => campusProfile(...normal.point(s, t)), W = w + (isHall ? 0.69 : 0.53), D = d + (isHall ? 0.64 : 0.84); let low = 1 / 0, high = -1 / 0;
 const read = (s, t) => { const y = height(s, t); low = Math.min(low, y), high = Math.max(high, y); }; for (const sign of [-1, 1]) {
  const nx = Math.ceil(W / 0.5), nz = Math.ceil(D / 0.5); for (let i = 0; i <= nx; i++) read(W * (i / nx - 0.5), sign * (d * 0.5 + 0.54));
  for (let i = 0; i <= nz; i++) read(sign * W * 0.5, D * (i / nz - 0.5));
 }
 const datum = high - 0.125, rigid = kit.local(x, z, theta, datum - height(0, 0), !0);
 return skirt(rigid, w, d, Math.max(0.34, datum - low + 0.28), datum, height), rigid.closePane = (u, v, row2) => row2 === 0 && datum - height(u, v) < 1, isHall && (rigid.highSill = (u) => datum - height(u, d / 2 + 0.32) > 0.27), rigid.slab = (s, t, W2, D2, c, h) => drawRim(T, a, normal, theta, w, d, W2, D2, c, h, height, label || "return"), rigid.compactAc = !0, rigid;
}
// Seat the existing (centre-graded) sealed hostel blocks and CECE crosswing
// without raising their roofs, shifting thresholds or extending colliders.
function onPinnedApron(T, a, kit, row) {
 const [label,px,pz,yaw,w,d]=row, b=kit.local(px,pz,yaw,0,true);
 if (!a.highRelief || !T) return b;
 const height=(u,v)=>campusProfile(...b.point(u,v)), datum=height(0,0);
 let low=datum;
 for (const sign of [-1,1]) for (const axis of [0,1]){
  const length=axis?d:w, n=Math.ceil(length/.45);
  for(let i=0;i<=n;i++){const along=length*(i/n-.5);low=Math.min(low,axis?height(sign*w/2,along):height(along,sign*d/2));}
 }
 if(datum-low<.045)return b; // Already seated on a level pad.
 // One retained foundation plus a terrain-following perimeter apron. No
 // full-width false wall in any through-passage: only closed blocks call this.
 const depth=datum-low+.24;
 b.put(0,-depth/2,0,w+.031,depth+.06,d+.031,"#918b7f");
 b.slab=(u,v,W,D,color,top)=>drawRim(T,a,b,yaw,w,d,W,D,color,top,height,label);
 return b;
}
export { onNorthApron, onPinnedApron };
