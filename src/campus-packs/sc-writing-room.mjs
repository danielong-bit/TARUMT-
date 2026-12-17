const sides = [-1, 1], central = -0.69, steel = "#303134", rim = "#9da4a2", ivory = "#edece6", mustard = "#e8a12f", orange = "#e5842c", red = "#b8343d", navy = "#304c77", cream = "#e4c3a0", rows = [
 [orange, mustard, orange, cream, mustard, red, navy, mustard], [cream, navy, mustard, orange, mustard, cream, mustard, orange], [mustard, red, cream, navy, "#afbcc7", cream, red, mustard],
 [cream, orange, mustard, orange, mustard, orange, cream, navy]
];
function classroomShell(T, lite) {
 const p = [], indices = [], ao = [], sections = [
  [0.194, 0.384, 0.153, 2e-3, 0.69], [0.218, 0.421, 0.192, 3e-3, 0.88], [0.193, 0.444, 0.208, 5e-3, 1], [0.051, 0.433, 0.21, 0.018, 0.85], [-0.125, 0.426, 0.201, 0.024, 0.7],
  [-0.167, 0.446, 0.179, 0.022, 0.83], [-0.18, 0.507, 0.172, 0.015, 0.72], [-0.185, 0.587, 0.185, 0.023, 0.8], [-0.202, 0.744, 0.219, 0.034, 0.93], [-0.215, 0.818, 0.223, 0.035, 0.94],
  [-0.216, 0.842, 0.201, 0.028, 1], [-0.216, 0.856, 0.167, 0.021, 1]
 ], n = lite ? 4 : 8; for (let i = 0; i < sections.length; i++) {
  const [x, y, w, k, f] = sections[i]; for (let j = 0; j <= n; j++) {
   const t = 2 * j / n - 1, q = Math.abs(t) ** 2; p.push(x + (i > 4 ? k * q : 0), y + (i > 0 && i < 6 ? k * q : 0) - (i > 8 ? 0.016 * q : 0), w * t); const shade = f * (0.96 + 0.04 * q);
   if (ao.push(shade, shade, shade), i > 0 && j > 0) { const h = i * (n + 1) + j; indices.push(h - n - 2, h - 1, h, h - n - 2, h, h - n - 1); }
  }
 }
 const g = new T.BufferGeometry();
 return g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("color", new T.Float32BufferAttribute(ao, 3)), g.setIndex(indices), g.computeVertexNormals(), g.computeBoundingBox(), g.computeBoundingSphere(), g;
}
function joinery(T, b, a, floor) {
 const proto = new T.CylinderGeometry(0.5, 0.5, 1, a.lite ? 4 : 6, 1, !0), pos = [], norm = [], inks = [], idx = [], dir = new T.Vector3(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), c = new T.Color(), q = new T.Quaternion();
 function tube(x, y, z, X, Y, Z, d = 0.026, ink = steel) {
  const offset = pos.length / 3, [u, w] = b.point(x, z), [v, k] = b.point(X, Z); dir.set(v - u, Y - y, k - w); const length = dir.length(); q.setFromUnitVectors(up, dir.normalize()), c.set(ink);
  for (let j = 0; j < proto.attributes.position.count; j++)
   p.fromBufferAttribute(proto.attributes.position, j), p.set(p.x * d, p.y * length, p.z * d).applyQuaternion(q), pos.push(p.x + (u + v) / 2, p.y + floor + (y + Y) / 2, p.z + (w + k) / 2), p.fromBufferAttribute(proto.attributes.normal, j).applyQuaternion(q), norm.push(p.x, p.y, p.z), inks.push(c.r, c.g, c.b);
  for (const n of proto.index.array) idx.push(offset + n);
 }
 function flush() {
  proto.dispose(); const g = new T.BufferGeometry(); for (const [key, arr] of [["position", pos], ["normal", norm], ["color", inks]])
   g.setAttribute(key, new T.Float32BufferAttribute(arr, 3));
  g.setIndex(idx), g.computeBoundingBox(), g.computeBoundingSphere();
  const frame = new T.Mesh(g, new T.MeshStandardMaterial({ name: "Tutorial / frame", roughness: 0.62, metalness: 0.095, vertexColors: !0 }));
  frame.name = "Campus / tutorial joinery", frame.receiveShadow = !0, frame.userData.gradeAnchor = b.point(0, 0), a.scene.add(frame);
 }
 return { tube, flush };
}
function desks(T, b, a, block, floor) {
 const mat = new T.MeshStandardMaterial({
  name: "Tutorial / molded polypropylene", roughness: 0.58, metalness: 0, side: T.DoubleSide, vertexColors: !0
 }), set = new T.InstancedMesh(classroomShell(T, a.lite), mat, rows.length * 8), transform = new T.Matrix4(), colour = new T.Color(); let number = 0;
 const put = (x, y, z, w, h, d, ink) => b.put(x, floor + y, z, w, h, d, ink), { tube, flush } = joinery(T, b, a, floor); for (let i = 0; i < rows.length; i++) for (const side of sides) {
  const x = -12.3 - i * 1.225, u = x + 0.388, center = central + side * 1.919; block(x + 0.16, center, 0.963, 2.328); for (const q of [-0.577, 0.577]) {
   const z = center + q; put(u, 0.722, z, 0.479, 0.069, 1.135, "#4f4d55"), put(u, 0.754, z, 0.478, 0.033, 1.13, (i + (q > 0 ? 1 : 0)) % 3 ? "#afb3bc" : "#bdc1c8"); for (const f of sides) {
    const k = z + f * 0.498; tube(u - 0.17, 0.694, k, u - 0.232, 0.042, k, 0.031), tube(u + 0.164, 0.695, k, u + 0.23, 0.042, k, 0.031), tube(u - 0.232, 0.036, k, u + 0.23, 0.036, k, 0.034);
   }
   a.lite || tube(u + 0.169, 0.563, z - 0.513, u + 0.169, 0.563, z + 0.513, 0.03);
  }
  for (let j = 0; j < 4; j++) {
   const tint = rows[i][(side > 0 ? 4 : 0) + j], z = center + (j - 1.5) * 0.577, seat = x + ((number * 73 + 17) % 11 - 5) * 69e-4, yaw = number % 7 === 4 ? 0.082 : number % 5 === 0 ? -0.039 : 0, [xx, k] = b.point(seat, z);
   transform.makeRotationY(yaw), transform.setPosition(xx, floor, k), set.setMatrixAt(number, transform), set.setColorAt(number, colour.set(tint)); const c = Math.cos(yaw), s = Math.sin(yaw);
   for (const sign of sides) for (const r of sides) {
    const tx = 0.128 * sign, tz = 0.139 * r, bx = 0.217 * sign, bz = 0.174 * r; tube(seat + c * tx + s * tz, 0.424, z - s * tx + c * tz, seat + c * bx + s * bz, 0.014, z - s * bx + c * bz, 0.025);
   }
   if (!a.lite) {
    for (let m = -2; m <= 2; m++) {
     const off = 0.044 * m;
     tube( seat - 0.184 + 0.022 * (off / 0.18) ** 2 + s * off, 0.46, z + c * off + s * 0.184, seat - 0.198 + 0.022 * (off / 0.18) ** 2 + s * off, 0.589, z + c * off + s * 0.198, 0.011, tint );
    }
    tube(seat - 0.156, 0.405, z - 0.156, seat - 0.156, 0.405, z + 0.156, 0.026);
   }
   number++;
  }
 }
 flush(), set.name = "Campus / infill tutorial shells", set.receiveShadow = !0, set.castShadow = !a.lite, set.computeBoundingBox(), set.computeBoundingSphere(), a.scene.add(set);
}
function teachingFurniture(T, b, a, block, floor) {
 desks(T, b, a, block, floor);
 const put = (x, y, z, w, h, d, ink, r = 0, rx = 0, rz = 0) => b.put(x, floor + y, z, w, h, d, ink, r, rx, rz), disc = (x, y, z, w, h, d, ink) => b.cylinder(x, floor + y, z, w, h, d, ink), paper = "#f2efe6", rack = "#535658", screen = "#d5d8d9";
 put(-8.867, 1.601, central, 0.075, 1.32, 4.763, rim), put(-8.908, 1.603, central, 0.018, 1.255, 4.693, "#dedfdb"), put(-8.974, 0.936, central, 0.174, 0.034, 4.706, rack);
 for (const j of [0, 1, 2]) put(-9.001, 0.968, central + 1.48 + j * 0.169, 0.024, 0.026, 0.135, [navy, steel, red][j]);
 put(-9.052, 3.008, central, 0.139, 0.104, 2.242, ivory), put(-9.053, 1.943, central, 0.028, 2.086, 2.097, screen);
 for (const z of [-1.052, 1.052]) put(-9.059, 1.934, central + z, 0.033, 2.063, 0.022, steel); put(-9.059, 0.898, central, 0.057, 0.044, 2.168, steel); for (const k of sides)
  put(-8.964, 2.932, central + k * 1.515, 0.254, 0.137, 0.224, steel), put(-9.095, 2.937, central + k * 1.515, 0.016, 0.072, 0.095, rack);
 const dx = -9.866, dz = -3.477; block(dx, dz, 0.801, 1.765), put(dx, 0.722, dz, 0.728, 0.07, 1.697, rack), put(dx, 0.756, dz, 0.723, 0.031, 1.689, "#c7c8bf");
 for (const z of [-0.781, 0.781]) put(dx, 0.347, dz + z, 0.678, 0.682, 0.048, rim);
 put(dx - 0.296, 0.434, dz, 0.047, 0.498, 1.567, "#bebfb6"), put(dx - 0.049, 0.924, dz, 0.486, 0.292, 0.796, "#ad7356"), put(dx, 1.093, dz, 0.55, 0.055, 0.833, "#95553c"), put(dx, 1.135, dz, 0.203, 0.027, 0.271, steel), put(dx, 1.198, dz, 0.056, 0.181, 0.06, rack), put(dx, 1.366, dz, 0.047, 0.301, 0.505, steel, 0, 0, 0.056), put(dx + 0.031, 1.366, dz, 0.013, 0.274, 0.474, "#20252a", 0, 0, 0.056), put(dx + 0.129, 0.805, dz + 0.618, 0.184, 0.033, 0.358, steel);
 for (let i = 1; i < 15; i++) put(-17.86 + i * 0.6, 3.183, central, 0.016, 0.018, 8.02, rim); for (let i = 1; i < 14; i++) put(-13.317, 3.183, -4.82 + i * 0.6, 8.9, 0.019, 0.014, rim);
 for (const x of [-11.291, -15.532]) put(x, 3.101, central, 0.236, 0.195, 7.972, "#dcd8ce"); for (const x of [-10.31, -13.31, -16.31]) for (const z of [-3.33, central, 1.96])
  if (put(x, 3.14, z, 0.561, 0.093, 1.045, rim), put(x, 3.086, z, 0.521, 0.021, 1.017, paper), !a.lite) for (let j = -4; j <= 4; j++) put(x, 3.059, z + j * 0.103, 0.521, 0.037, 0.012, rim);
 if (put(-12.79, 2.904, central, 0.045, 0.563, 0.052, rack), put(-12.79, 2.58, central, 0.319, 0.166, 0.439, "#737780"), put(-12.622, 2.579, central - 0.093, 0.038, 0.086, 0.101, "#2a2e34"), !a.lite) for (let i = -2; i <= 2; i++) put(-12.79, 2.489, central + i * 0.072, 0.234, 0.022, 0.043, rack);
 for (const [x, z] of [[-11.291, -0.69], [-15.532, -2.44], [-15.532, 1.17]]) {
  disc(x, 2.844, z, 0.036, 0.357, 0.036, ivory), disc(x, 2.657, z, 0.202, 0.142, 0.202, ivory);
  for (let j = 0; j < 3; j++) { const r = j * Math.PI * 2 / 3 + 0.25; put(x + 0.35 * Math.cos(r), 2.684, z - 0.35 * Math.sin(r), 0.591, 0.029, 0.116, "#dfddd3", r, 0.12); }
 }
 if (put(-13.282, 2.841, -4.458, 1.617, 0.243, 0.48, ivory), put(-13.282, 2.777, -4.205, 1.431, 0.087, 0.028, rack), !a.lite) for (let j = 0; j < 13; j++) put(-13.971 + j * 0.111, 2.777, -4.183, 0.016, 0.094, 0.019, rim);
}
export { teachingFurniture };
