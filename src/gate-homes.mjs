import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const tones = [
 { wall: "#c4bba6", edge: "#d0c7b4", shade: "#64706a", metal: "#706d60" }, { wall: "#b3bda9", edge: "#c4c9b6", shade: "#5d6e66", metal: "#77736a" },
 { wall: "#c8b2a4", edge: "#d2c0b1", shade: "#7f5c51", metal: "#6b6961" }, { wall: "#c0bbb0", edge: "#d0cabb", shade: "#6e7373", metal: "#7a756b" }
];
function gateHomeFinishes(T) {
 const unit = new T.BoxGeometry(), skin = new T.MeshStandardMaterial({ name: "Malinja residence / fittings", vertexColors: !0, roughness: 0.87 }), decay = new T.MeshStandardMaterial({ name: "Malinja residence / storm damage", vertexColors: !0, roughness: 0.95 }), colors = /* @__PURE__ */ new Map(), pose = new T.Object3D(), palette = (i) => tones[(i * 7 + Math.floor(i / 4)) % tones.length];
 function add(a, x, z, h, anchor, i) {
  const p = palette(i), s = i % 2 === 0 ? 1 : -1, kind = (i + Math.floor(i / 4)) % 3, common = [], late = [];
  function part(px, y, d, w, b, l, c, rx = 0, rz = 0, target = common) {
   const g = unit.clone();
   pose.position.set(px, y, -d), pose.scale.set(w, b, l), pose.rotation.set(rx, 0, rz), pose.updateMatrix(), g.applyMatrix4(pose.matrix), colors.has(c) || colors.set(c, new T.Color(c));
   const { r, g: green, b: blue } = colors.get(c), rgb = new Float32Array(g.attributes.position.count * 3); for (let n = 0; n < rgb.length; n += 3)
    rgb[n] = r, rgb[n + 1] = green, rgb[n + 2] = blue;
   g.setAttribute("color", new T.BufferAttribute(rgb, 3)), target.push(g);
  }
  const screened = i === 0 || i === 5 || i === 10, wx = s * (screened ? 0.2 : 0.67), wy = screened ? 1.91 : h * 0.54, ww = screened ? 4.38 : [2.74, 1.97, 2.2][kind], wh = screened ? 0.85 : [1.04, 0.72, 1.04][kind];
  part(0, 0.23, 0.039, 5.85, 0.48, 0.085, "#838073"), part(s * 1.11, 0.095, 0.084, 3.58, 0.17, 0.022, "#69695a"), part(s * 2.74, h * 0.49, 0.04, 0.16, h * 0.98, 0.1, p.edge), part(wx, wy, 0.044, ww + 0.18, wh + 0.16, 0.11, p.edge), part(wx, wy, 0.106, ww, wh, 0.037, "#333e39"), part(wx, wy - wh * 0.54, 0.16, ww + 0.28, 0.075, 0.23, "#928f7d"), screened && (part(wx, 0.96, 0.064, ww + 0.16, 0.99, 0.13, p.edge), part(wx, 1.435, 0.16, ww + 0.24, 0.062, 0.21, p.metal));
  for (const f of screened ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.31, 0, 0.31]) part(wx + ww * f, wy, 0.141, 0.043, wh, 0.052, p.metal);
  part(wx, wy + 0.14, 0.144, ww, 0.06, 0.052, p.shade), part(wx, wy - 0.16, 0.144, ww, 0.045, 0.052, p.metal), screened || kind !== 1 ? (part(wx, wy + wh * 0.51 + 0.16, 0.24, ww + 0.39, 0.07, 0.51, p.shade, -0.2), part(wx, wy + wh * 0.51 + 0.11, 0.49, ww + 0.39, 0.065, 0.062, p.metal)) : (part(-s * 1.68, 1.03, 0.063, 0.68, 2.02, 0.13, p.edge), part(-s * 1.68, 1.04, 0.14, 0.56, 1.9, 0.042, p.shade), part(-s * 1.8, 0.98, 0.181, 0.075, 0.036, 0.045, "#aaaa98"));
  const vent = -s * 1.63, ventY = h * 0.76; part(vent, ventY, 0.061, 0.59, 0.31, 0.11, "#62665b"); for (const f of [-0.09, 0, 0.09]) part(vent, ventY + f, 0.122, 0.49, 0.038, 0.045, p.edge);
  const pipe = s * 2.49;
  if (part(0, h + 0.13, 0.16, 5.78, 0.12, 0.16, p.metal), part(pipe, (h + 0.09) / 2 + 0.1, 0.16, 0.08, h - 0.11, 0.08, "#7c8073"), part(pipe, 0.2, 0.24, 0.09, 0.08, 0.22, "#7c8073"), i % 3 === 1 && kind !== 1 && !screened) {
   part(-s * 1.63, h * 0.45, 0.19, 0.62, 0.38, 0.3, "#9d9e90"), part(-s * 1.63, h * 0.45, 0.349, 0.39, 0.23, 0.024, "#5f675e");
   for (const f of [-0.072, 0, 0.072]) part(-s * 1.63, h * 0.45 + f, 0.366, 0.32, 0.02, 0.02, "#a7a89b");
   for (const f of [-0.24, 0.24]) part(-s * 1.63 + f, h * 0.45 - 0.21, 0.18, 0.065, 0.073, 0.29, p.metal);
  }
  if ([0, 2, 4, 5, 7, 9, 11].includes(i)) {
   const mid = s * 0.62, ridge = h + 1.01;
   part(mid, ridge + 0.095, -4.47, 1.54, 0.5, 1.22, p.edge), part(mid, ridge + 0.15, -3.842, 1.29, 0.24, 0.043, "#414841"), part(mid, ridge + 0.15, -3.816, 0.052, 0.24, 0.026, p.edge);
   for (const f of [-0.067, 0, 0.067]) part(mid, ridge + 0.15 + f, -3.809, 1.25, 0.022, 0.025, "#6e7162");
   for (const side of [-1, 1]) part(mid + side * 0.4, ridge + 0.4, -4.47, 0.85, 0.076, 1.39, i % 3 === 1 ? "#675951" : "#78584d", 0, -side * 0.12);
  }
  i % 3 !== 0 && (part(wx + s * 0.19, wy - 0.03, 0.203, ww * 0.59, 0.097, 0.076, "#6d6051", 0, 0.22, late), i % 3 === 2 && part(wx - s * 0.13, wy + 0.16, 0.213, ww * 0.71, 0.083, 0.072, "#51483d", 0, -0.09, late));
  function flush(parts, m, host, label) {
   if (!parts.length) return; const g = mergeGeometries(parts); for (const b of parts) b.dispose(); const q = new T.Mesh(g, m);
   q.position.set(x, 0, z), q.name = "Malinja residence " + (i + 1) + " / " + label, q.userData.gradeAnchor = anchor, q.receiveShadow = !0, host.add(q);
  }
  flush(common, skin, a.scene, "rear fa\xE7ade"), flush(late, decay, a.after, "weathered boards");
 }
 return { add, palette };
}
export { gateHomeFinishes };
