import { refineGround } from "./refine-ground.mjs";
import { prepareCampusRoads } from "./refine-road.mjs";
const tiny = 1e-5;
function makeCampusGround(T, profile, { bounds = [-750, -750, 750, 750], near = [-410, -290, 480, 312], step = 5, outStep = 48, datum = -0.032, material, cutRects = [], refineRects = [], adaptiveGround = !0, groundStats = null } = {}) {
 const [west, north, east, south] = bounds; if (typeof profile != "function" || step <= 0 || outStep <= 0 || !(west < east && north < south)) throw Error("Invalid campus ground options");
 const axis = (from, to, a, b, extra, innerA, innerB) => {
  const hotA = Math.max(a, from), hotB = Math.min(b, to), values = [from, to, hotA, hotB, ...extra.filter((k) => k > from && k < to)];
  for (let i = from + outStep; i < hotA; i += outStep) values.push(i); for (let i = hotA + step, k = 1; i < hotB; i += step, k++)
   adaptiveGround && (i < innerA || i > innerB) && k & 1 || values.push(i);
  for (let i = hotB + outStep; i < to; i += outStep) values.push(i); const sorted = [...new Set(values)].sort((x, y) => x - y), clean = [];
  for (const v of sorted) (!clean.length || v - clean.at(-1) >= 5e-3) && clean.push(v); return clean;
 }, edges = (r, coord, size) => [r[coord] - r[size] / 2, r[coord] + r[size] / 2], lines = (coord, size) => [...cutRects.flatMap((r) => edges(r, coord, size)), ...refineRects.flatMap((r) => edges(r, coord, size))], xx = axis(west, east, near[0], near[2], lines("x", "w"), -380, 439), zz = axis(north, south, near[1], near[3], lines("z", "d"), -209, 260), pos = [], uv = [], idx = [], rgb = [];
 for (const z of zz) for (const x of xx) {
  const y = profile(x, z); if (!Number.isFinite(y)) throw Error("Ground mesh profile must be finite");
  pos.push(x, y + datum, z), uv.push((x - west) / (east - west), 1 - (z - north) / (south - north));
  const dx = (profile(x + 1, z) - profile(x - 1, z)) * 0.5, dz = (profile(x, z + 1) - profile(x, z - 1)) * 0.5, bank = Math.max(0, Math.min(0.67, (Math.hypot(dx, dz) - 0.17) * 1.7)), mottling = 0.963 + 0.041 * Math.sin(0.027 * x + 0.041 * z) + 0.022 * Math.sin(0.131 * x - 0.095 * z);
  rgb.push(mottling * (1 + bank * 0.16), mottling * (1 - bank * 0.21), mottling * (1 - bank * 0.32));
 }
 for (let j = 0; j < zz.length - 1; j++) for (let i = 0; i < xx.length - 1; i++) {
  const x = (xx[i] + xx[i + 1]) / 2, z = (zz[j] + zz[j + 1]) / 2; if (cutRects.some((r) => Math.abs(x - r.x) < r.w * 0.5 && Math.abs(z - r.z) < r.d * 0.5)) continue;
  const a = i + j * xx.length, b = a + xx.length; idx.push(a, b, a + 1, a + 1, b, b + 1);
 }
 const refinedIdx = adaptiveGround ? refineGround({ pos, idx, uv, rgb, profile, datum, cutRects, lite: step >= 4.5, stats: groundStats }) : idx, g = new T.BufferGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), g.setIndex(refinedIdx), g.computeVertexNormals(), g.computeBoundingBox(), g.computeBoundingSphere();
 const tinted = material?.clone(); tinted && (tinted.vertexColors = !0); const mesh = new T.Mesh(g, tinted); return mesh.name = "V7 \xB7 terrain mesh", mesh.receiveShadow = !0, mesh;
}
const pathMesh = (o) => /^Campus streets \/ /.test(o.name) || o.userData.gradeSurface === !0 || /^(?:Campus|V7) \/ .*?(?:pavement|road|walkway|path)/i.test(o.name), flatRoad = (m) => /asphalt|long road|road edge|road paint|laterite/i.test(m?.name ?? "");
function gradeLegacyScene(T, { roots, grade, makeGround = !0, cutRects = [], refineRects = [], pads = [], lite = !1, adaptiveGround = !0 } = {}) {
 if (!Array.isArray(roots) || typeof grade != "function") throw Error("Invalid grading scene");
 const stats = { groundMeshes: 0, layoutBatches: 0, deformedVertices: 0, rigid: 0, instances: 0 }, refined = prepareCampusRoads(T, { roots, grade, lite, stats: stats.roads = {} }), pos = new T.Vector3(), center = new T.Vector3(), origin = new T.Vector3(), step = new T.Matrix4(), inverse = new T.Matrix4(), bbox = new T.Box3();
 function selection(o) { return pads.find((p) => p.names?.some((name) => typeof name == "string" ? o.name.startsWith(name) : name.test(o.name))); }
 function rigid(o, y) { Math.abs(y) < tiny || (o.getWorldPosition(pos), pos.y += y, o.parent && o.parent.worldToLocal(pos), o.position.copy(pos), o.updateWorldMatrix(!1, !0), stats.rigid++); }
 function planeCopy(o) {
  const g = o.geometry; if (!o.userData.gradeSurface && !flatRoad(o.material) || g.type !== "PlaneGeometry") return null;
  const sx = o.getWorldScale(new T.Vector3()), nx = Math.max(1, Math.min(140, Math.ceil(sx.x / 4))), ny = Math.max(1, Math.min(140, Math.ceil(sx.y / 4)));
  return new T.PlaneGeometry(g.parameters.width, g.parameters.height, nx, ny);
 }
 function bend(o, geometry) {
  geometry ??= o.geometry.clone(); const v = geometry.getAttribute("position"); if (!(!v || v.count < 3)) {
   inverse.copy(o.matrixWorld).invert(); for (let i = 0; i < v.count; i++)
    pos.fromBufferAttribute(v, i).applyMatrix4(o.matrixWorld), pos.y += grade(pos.x, pos.z), pos.applyMatrix4(inverse), v.setXYZ(i, pos.x, pos.y, pos.z);
   v.needsUpdate = !0, geometry.computeVertexNormals(), geometry.computeBoundingBox(), geometry.computeBoundingSphere(), o.geometry = geometry, stats.deformedVertices += v.count, stats.layoutBatches++;
  }
 }
 function visit(o) {
  if (o.userData.leaveUnchanged) return; const manual = o.userData.gradeAnchor;
  if (Array.isArray(manual) && manual.length === 2 && manual.every(Number.isFinite)) { rigid(o, grade(manual[0], manual[1])); return; }
  const pin = selection(o); if (pin) { rigid(o, grade(pin.x, pin.z) + (pin.extraY ?? 0)); return; }
  if (o.isInstancedMesh && o.count) {
   inverse.copy(o.matrixWorld).invert(); for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, step), origin.setFromMatrixPosition(step).applyMatrix4(o.matrixWorld); const fit = o.userData.instanceGradePads?.[i], y = fit ? grade(fit[0], fit[1]) : grade(origin.x, origin.z);
    Math.abs(y) < tiny || (origin.y += y, origin.applyMatrix4(inverse), step.setPosition(origin), o.setMatrixAt(i, step), stats.instances++);
   }
   o.instanceMatrix.needsUpdate = !0, o.computeBoundingSphere(), o.computeBoundingBox();
  } else if (o.isMesh && o.geometry?.isBufferGeometry) {
   if (makeGround && o.material?.name === "laterite" && o.geometry.type === "PlaneGeometry" && Math.min(o.getWorldScale(new T.Vector3()).x, o.getWorldScale(new T.Vector3()).y) > 1e3) {
    if (stats.groundMeshes > 0) throw Error("More than one base campus ground plane");
    const revised = makeCampusGround(T, grade, { step: lite ? 5 : 3.5, material: o.material, cutRects, refineRects, adaptiveGround, groundStats: stats.ground = {} }), parent = o.parent;
    parent.add(revised), parent.remove(o), stats.groundMeshes++; return;
   }
   if (pathMesh(o) || flatRoad(o.material)) { bend(o, refined.get(o) ?? planeCopy(o)); return; }
   o.geometry.boundingBox || o.geometry.computeBoundingBox(), bbox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(center); const y = grade(center.x, center.z);
   Number.isFinite(y) && rigid(o, y);
  } else for (const child of o.children.slice()) visit(child);
 }
 for (const root of roots) { root.updateWorldMatrix(!0, !0); for (const child of root.children.slice()) visit(child); }
 return stats;
}
export { gradeLegacyScene, makeCampusGround };
