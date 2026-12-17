import { gatePoint, gateCenter } from "./gate-alignment.mjs";
function rainwood(T, scene, after, grade) {
 const crowns = [], anchors = [], origin = (x, z) => gatePoint(x + gateCenter[0], z + gateCenter[1]); let seed = 2126;
 const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296; for (const [phase, root] of [[0, scene], [1, after]]) {
  let limb = function(pts, rad, rough = 1) {
   const curve = new T.CatmullRomCurve3(pts), N = pts.length * 3, n = rad > 0.3 ? 13 : 7, frames = curve.computeFrenetFrames(N, !1), start = vertices.length / 3; for (let j = 0; j <= N; j++) {
    const t = j / N, c = curve.getPointAt(t); for (let i = 0; i < n; i++) {
     const a = i * 6.283185 / n, k = start + j * n + i, l = start + j * n + (i + 1) % n, r = rad * (1 - 0.945 * t) * (0.96 + 0.115 * Math.sin(5 * a + t * 3) + 0.13 * rand()) * (1 + 0.27 * Math.exp(-t * 19)), p = c.clone().addScaledVector(frames.normals[j], r * Math.cos(a)).addScaledVector(frames.binormals[j], r * Math.sin(a)), v = (0.49 + 0.34 * rand() + 0.17 * Math.sin(5 * a + t * 3)) * rough;
     vertices.push(p.x, p.y, p.z), tints.push(v, v * (0.91 + 0.11 * rand()), v * 0.81), j && tri.push(k - n, l - n, k, l - n, l, k);
    }
   }
  }; const vertices = [], tri = [], tints = []; for (const [x, z, scale] of [[-14.41, 8.15, 1], [14.87, 4.5, 0.73]]) {
   const [u, v] = origin(x, z), h = grade(u, v), pos = (a, b, c) => { const [X, Z] = origin(x + a * scale, z + c * scale); return new T.Vector3(X, h + b * scale, Z); }, sense = x < 0 ? 1 : -1;
   if (!phase)
    limb([pos(0, -0.14, 0), pos(0.06, 2, 0.04), pos(0.58, 4.5, -0.31), pos(1.5, 6.3, -1), pos(0.98, 8.7, -1.3)], 0.63 * scale);
   else {
    for (let n2 = 0; n2 < 9; n2++) {
     const a = n2 * 0.698, k = Math.cos(a) * 0.55, l = Math.sin(a) * 0.55;
     limb([pos(k * 3, 0.16, l * 3), pos(k * 1.34, 1.3, l * 1.5), pos(k + 0.18, 3, l), pos(0.64 + k * 0.6, 4.5, l * 0.5 - 0.3), pos(1.04, 5.8, -0.78)], (0.27 + rand() * 0.15) * scale, 0.78);
    }
    for (let n2 = 0; n2 < 13; n2++) {
     const a = (n2 - 6) * 0.212, r = 2.7 + rand() * 4.1, dx = Math.cos(a) * sense, dz = Math.sin(a);
     limb([pos(0, 1.58, 0), pos(dx * 0.85, 0.57, dz), pos(dx * 2, 0.18, dz * 2), pos(dx * r * 0.76, 0.102, dz * r * 0.76 + 0.52), pos(dx * r, 0.025, dz * r)], 0.22 * scale);
    }
   }
   const n = phase ? 8 : 7; for (let i = 0; i < n; i++) {
    const a = i * 6.28 / n + phase * 0.29, r = phase ? 7 + rand() * 4.1 : 3.4 + rand() * 2.35, dx = Math.cos(a) * r, dz = Math.sin(a) * r, y = 5.95 + rand() * 2.15, base = pos(0.54, 4.5, -0.32), fork = pos(dx * 0.44 + 0.72, y - 0.49, dz * 0.47 - 0.7), end = pos(dx + 0.64, y + 0.9 + rand() * 1.75, dz - 0.41);
    limb([base, fork, pos(dx * 0.81 + 0.67, y + 0.09, dz * 0.78 - 0.54), end], 0.285 * scale), phase && anchors.push([fork.x, fork.y, fork.z]); for (const s of [-1, 1]) {
     const tip = end.clone().add(new T.Vector3(s * 1.9 * Math.sin(a) * scale, rand() * 1.4 - 0.85, -s * 2.07 * Math.cos(a) * scale));
     limb([fork, tip.clone().lerp(fork, 0.47).add(new T.Vector3(0, -0.45, 0)), tip], 0.14 * scale), crowns.push([phase, tip.x, tip.y, tip.z, scale]);
    }
    crowns.push([phase, end.x, end.y, end.z, scale]);
   }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3)), geo.setAttribute("color", new T.Float32BufferAttribute(tints, 3)), geo.setIndex(tri), geo.computeVertexNormals();
  const bark = new T.MeshStandardMaterial({ color: 6642505, vertexColors: !0, side: T.DoubleSide, roughness: 0.96 }), q = new T.Mesh(geo, bark);
  q.receiveShadow = q.castShadow = !0, q.name = "Gate 1 / rain tree wood", root.add(q);
 }
 return { crowns, anchors };
}
export { rainwood };
