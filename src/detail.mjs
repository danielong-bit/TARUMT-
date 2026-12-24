import { campusProfile } from "./campus-height.mjs";
import { scatter, zones } from "./debris-layout.mjs";
// Ground has a -32 mm skin offset. Indexed pavement already includes its
// finished height. Ignore unrelated upper storeys above the outdoor surface.
function contact(field, x, z) {
 // Standalone scenes without the walking index still follow the campus terrain.
 if (!field) return campusProfile(x, z) - .032;
 const surfaces = field.at(x, z);
 const base = surfaces.find(s => s.id === "ground");
 if (!base) return null;
 let y = base.y - (base.groundSkin ? 0 : .032);
 for (const s of surfaces) {
  if (s !== base && s.y > y && s.y <= base.y + .2) y = s.y;
 }
 return y;
}

function installDebris(T, root, colliders, lite, field) {
 const rows = scatter(1721, zones, lite ? 45 : 90, colliders), kinds = [
  [new T.IcosahedronGeometry(1, 0), "#77786b", [1, 0.32, 0.51]], [new T.PlaneGeometry(1, 1, 2, 2), "#8d6845", [1, 1.8, 1]], [new T.PlaneGeometry(1, 1, 1, 1), "#a39d7a", [0.68, 1, 1]],
  [new T.IcosahedronGeometry(1, 0), "#544c37", [0.8, 0.39, 1.15]]
 ], materials = [], o = new T.Object3D(); for (let k = 0; k < 4; k++) {
  const [g, color, [u, v, w]] = kinds[k], m = new T.MeshStandardMaterial({ color, side: T.DoubleSide, transparent: !0, depthWrite: !1, roughness: 0.92, opacity: 0, forceSinglePass: !0 }), batch = rows.filter((row) => row[4] === k), mesh = new T.InstancedMesh(g, m, batch.length);
  mesh.name = "seeded ground fragments " + k, mesh.receiveShadow = !0, mesh.castShadow = !1; mesh.count = 0; for (let i = 0; i < batch.length; i++) {
   const [x, z, s, yaw] = batch[i];
   const y = contact(field, x, z);
   if (y === null) continue;
   // Fit a tangent plane once, rejecting fragments that straddle a kerb or cut.
   const l = contact(field,x-s,z), r = contact(field,x+s,z);
   const n = contact(field,x,z-s), b = contact(field,x,z+s);
   if ([l,r,n,b].includes(null) || Math.max(Math.abs(l+r-2*y), Math.abs(n+b-2*y)) > .018) continue;
   const normal = new T.Vector3(l-r, 2*s, n-b).normalize();
   if (normal.y < .94) continue;
   const sheet = k === 1 || k === 2;
   o.scale.set(u*s, v*s, w*s);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), normal);
   o.rotateY(yaw);
   if (sheet) { o.rotateX(-Math.PI/2); o.rotateZ(.18); }
   // Seat stones slightly into the surface. Lift paper just enough to avoid z-fighting.
   o.position.set(x, y + (sheet ? .004 : .72*v*s), z);
   o.updateMatrix();
   mesh.setMatrixAt(mesh.count++, o.matrix);
  }
  mesh.computeBoundingSphere(), root.add(mesh), materials.push(m);
 }
 let last = -1; return (f) => { if (f === last) return; last = f; root.visible = f > 3e-3; for (let i = 0; i < materials.length; i++) { const mat = materials[i]; mat.opacity = f * 0.87; mat.depthWrite = f > 0.995; } };
}
export { installDebris };
