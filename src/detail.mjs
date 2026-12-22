import { scatter, zones } from "./debris-layout.mjs";
function installDebris(T, root, colliders, lite) {
 const rows = scatter(1721, zones, lite ? 45 : 90, colliders), kinds = [
  [new T.IcosahedronGeometry(1, 0), "#77786b", [1, 0.32, 0.51]], [new T.PlaneGeometry(1, 1, 2, 2), "#8d6845", [1, 1.8, 1]], [new T.PlaneGeometry(1, 1, 1, 1), "#a39d7a", [0.68, 1, 1]],
  [new T.IcosahedronGeometry(1, 0), "#544c37", [0.8, 0.39, 1.15]]
 ], materials = [], o = new T.Object3D(); for (let k = 0; k < 4; k++) {
  const [g, color, [u, v, w]] = kinds[k], m = new T.MeshStandardMaterial({ color, side: T.DoubleSide, transparent: !0, depthWrite: !1, roughness: 0.92, opacity: 0, forceSinglePass: !0 }), batch = rows.filter((row) => row[4] === k), mesh = new T.InstancedMesh(g, m, batch.length);
  mesh.name = "seeded ground fragments " + k, mesh.receiveShadow = !0, mesh.castShadow = !1; for (let i = 0; i < batch.length; i++) {
   const [x, z, s, yaw] = batch[i];
   o.position.set(x, 0.122 + s * (k === 0 ? 0.24 : 0.08), z), o.scale.set(u * s, v * s, w * s), o.rotation.set(k === 1 || k === 2 ? -Math.PI / 2 : 0.13, yaw, 0.18, "YXZ"), o.updateMatrix(), mesh.setMatrixAt(i, o.matrix);
  }
  mesh.computeBoundingSphere(), root.add(mesh), materials.push(m);
 }
 let last = -1; return (f) => { if (f === last) return; last = f; root.visible = f > 3e-3; for (let i = 0; i < materials.length; i++) { const mat = materials[i]; mat.opacity = f * 0.87; mat.depthWrite = f > 0.995; } };
}
export { installDebris };
