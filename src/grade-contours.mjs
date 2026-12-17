function contourPaths({ sample, bounds, step = 7, interval = 2, offset = 0, project = (x, z) => [x, z] }) {
 if (typeof sample != "function" || typeof project != "function" || !Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(Number.isFinite) || step <= 0 || interval <= 0 || !Number.isFinite(offset)) throw Error("Invalid relief contour config");
 const [l, n, r, s] = bounds; if (r <= l || s <= n) throw Error("Invalid relief bounds"); const nx = Math.ceil((r - l) / step) + 1, nz = Math.ceil((s - n) / step) + 1;
 if (nx * nz > 9e4) throw Error("Contour grid too dense");
 const x = Array.from({ length: nx }, (_, i) => Math.min(r, l + step * i)), z = Array.from({ length: nz }, (_, i) => Math.min(s, n + step * i)), grid = z.map((q) => x.map((p) => {
  const h = sample(p, q); return Number.isFinite(h) ? h : null;
 })), contours = /* @__PURE__ */ new Map(), format = (a, b) => project(a, b).map((v) => Number(v.toFixed(2))).join(" ");
 function tri(points, hs) {
  if (hs.some((h) => h === null)) return; let lo = Math.min(...hs), hi = Math.max(...hs); if (hi - lo < 1e-7) return;
  const first = Math.ceil((lo - offset) / interval), last = Math.floor((hi - offset) / interval); if (last - first > 4e3) throw Error("Too many contour levels"); for (let i = first; i <= last; i++) {
   const h = i * interval + offset, ends = []; for (let k = 0; k < 3; k++) {
    const j = (k + 1) % 3, a = hs[k], b = hs[j]; if (a > h == b > h) continue; const t = (h - a) / (b - a);
    ends.push([points[k][0] + (points[j][0] - points[k][0]) * t, points[k][1] + (points[j][1] - points[k][1]) * t]);
   }
      ends.length !== 2 || Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]) < 5e-3 || (contours.has(i) || contours.set(i, []), contours.get(i).push(`M${format(...ends[0])}L${format(...ends[1])}`));
  }
 }
 for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
  const pts = [[x[i], z[j]], [x[i + 1], z[j]], [x[i + 1], z[j + 1]], [x[i], z[j + 1]]], ht = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
  (i + j) % 2 ? (tri([pts[0], pts[1], pts[3]], [ht[0], ht[1], ht[3]]), tri([pts[1], pts[2], pts[3]], [ht[1], ht[2], ht[3]])) : (tri([pts[0], pts[1], pts[2]], [ht[0], ht[1], ht[2]]), tri([pts[0], pts[2], pts[3]], [ht[0], ht[2], ht[3]]));
 }
 return [...contours].sort((a, b) => a[0] - b[0]).map(([n2, segments]) => ({ level: n2 * interval + offset, major: n2 % 2 === 0, d: segments.join("") }));
}
function addReliefLayer(svg, paths) {
 if (!svg || !paths.length) return null;
 const ns = "http://www.w3.org/2000/svg", g = svg.ownerDocument.createElementNS(ns, "g");
 g.setAttribute("class", "guide-relief"), g.setAttribute("aria-hidden", "true"), g.setAttribute("pointer-events", "none");
 for (const c of paths) { const p = svg.ownerDocument.createElementNS(ns, "path"); p.setAttribute("d", c.d), p.setAttribute("class", c.major ? "major" : "minor"), g.append(p); }
 return svg.prepend(g), g;
}
export { addReliefLayer, contourPaths };
