import {groundData} from '../src/ground-data.mjs';
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
test("scene terrain raises road vertices and rigid structures, keeps instanced props and supports an exact terrain cut", () => {
 const grade = (x, z) => 0.09 * x + 0.02 * z, root = new T.Group(), road = new T.Mesh(new T.PlaneGeometry(), new T.MeshStandardMaterial({ name: "asphalt" }));
 road.rotation.x = -Math.PI / 2, road.scale.set(24, 12, 1), road.position.set(6, 0.04, 0), root.add(road); const b = new T.Mesh(new T.BoxGeometry(8, 3, 4), new T.MeshBasicMaterial());
 b.position.set(10, 1.5, 2), root.add(b); const leaves = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 2);
 leaves.setMatrixAt(0, new T.Matrix4().makeTranslation(1, 0.5, 0)), leaves.setMatrixAt(1, new T.Matrix4().makeTranslation(7, 0.5, 2)), root.add(leaves);
 const stats = gradeLegacyScene(T, { roots: [root], grade, makeGround: !1 });
 assert.equal(stats.rigid, 1), assert.equal(stats.instances, 2), assert(stats.deformedVertices > 20), assert(Math.abs(b.position.y - (1.5 + grade(10, 2))) < 1e-8), root.updateMatrixWorld(!0);
 const pos = road.geometry.getAttribute("position"), v = new T.Vector3(); for (let i = 0; i < pos.count; i++)
  v.fromBufferAttribute(pos, i).applyMatrix4(road.matrixWorld), assert(Math.abs(v.y - grade(v.x, v.z) - 0.04) < 1e-5);
 const m = new T.Matrix4(); leaves.getMatrixAt(1, m), assert(Math.abs(m.elements[13] - (0.5 + grade(7, 2))) < 1e-6);
 const ground = makeCampusGround(T, grade, { bounds: [-12, -12, 12, 12], near: [-12, -12, 12, 12], step: 5, material: new T.MeshBasicMaterial({ side: T.DoubleSide }), cutRects: [{ x: 0, z: 0, w: 2, d: 4 }] });
 ground.updateMatrixWorld(); const hit = (x, z) => new T.Raycaster(new T.Vector3(x, 10, z), new T.Vector3(0, -1, 0), 0, 20).intersectObject(ground);
 assert.equal(hit(0, 0).length, 0), assert(Math.abs(hit(2, 2)[0].point.y - (grade(2, 2) - 0.032)) < 1e-6);
}), test("small laterite patches do not get mistaken for the one campus base terrain", () => {
 const root = new T.Group(), material = new T.MeshBasicMaterial({ name: "laterite" });
 for (const size of [1500, 16]) { const floor = new T.Mesh(new T.PlaneGeometry(), material); floor.rotation.x = -Math.PI / 2, floor.scale.set(size, size, 1), root.add(floor); }
 const result = gradeLegacyScene(T, { roots: [root], grade: () => 0, lite: !0 });
 assert.equal(result.groundMeshes, 1), assert.equal(root.children.length, 2), assert.equal(root.children.filter((x) => x.name === "V7 \xB7 terrain mesh").length, 1);
});

test('Transferred terrain preserves the synchronous mesh, openings, colours and normals',()=>{
 const profile=(x,z)=>Math.sin(x*.8)*Math.cos(z*.2);
 const options={bounds:[-8,-8,8,8],near:[-8,-8,8,8],step:2,cutRects:[{x:2,z:2,w:2,d:3}]};
 const raw=groundData(profile,options);
 const preparedGround=structuredClone(raw,{transfer:[raw.position.buffer,raw.color.buffer,raw.uv.buffer,raw.index.buffer]});
 const reference=makeCampusGround(T,profile,options).geometry;
 const actual=makeCampusGround(T,()=>assert.fail('duplicate elevation work'),{...options,preparedGround}).geometry;
 assert.deepEqual(actual.index.array,reference.index.array);
 for(const key of ['position','color','uv','normal'])assert.deepEqual(actual.attributes[key].array,reference.attributes[key].array);
});
