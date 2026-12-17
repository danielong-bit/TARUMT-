function validateWalkPath(mapOpen, points, stride = 0.12) {
 if (!Array.isArray(points) || points.length < 2 || !Number.isFinite(stride) || stride <= 0) throw Error("A path needs two finite walkable points");
 for (const p of points) if (p?.length !== 2 || !p.every(Number.isFinite)) throw Error("Walk path is not a finite X/Z chain"); let samples = 0, metres = 0;
 for (let step = 0; step < points.length - 1; step++) {
  const [x, z] = points[step], [xx, zz] = points[step + 1], d = Math.hypot(xx - x, zz - z), num = Math.max(1, Math.ceil(d / stride));
  for (let i = 0; i <= num; i++) { const a = x + (xx - x) * i / num, b = z + (zz - z) * i / num; if (!mapOpen(a, b)) return { ok: !1, blocked: [a, b], step, samples, metres }; samples++; }
  metres += d;
 }
 return { ok: !0, samples, metres };
}
function compactCoverage(zones) {
 const counts = { groundFloor: 0, publicExterior: 0, approximate: 0, unverified: 0 };
 return zones.reduce((a, z) => (z.status === "photo-interior" ? a.groundFloor++ : z.status === "photo-exterior" ? a.publicExterior++ : z.status === "map-only" ? a.approximate++ : a.unverified++, a), counts);
}
function resolveCampusZone(zones, x, z) {
 const hits = []; for (const a of zones) {
  const b = a.bounds; !b?.length || b.length !== 4 || !b.every(Number.isFinite) || b[0] >= b[2] || b[1] >= b[3] || x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3] && hits.push(a);
 }
 const surface = (a) => (a.bounds[2] - a.bounds[0]) * (a.bounds[3] - a.bounds[1]); return hits.sort((a, b) => surface(a) - surface(b))[0] ?? null;
}
export { compactCoverage, resolveCampusZone, validateWalkPath };
