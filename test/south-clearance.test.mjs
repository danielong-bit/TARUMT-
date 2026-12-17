import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { gateAssembly, gateCenter } from "../src/gate-alignment.mjs";
import { buildGate } from "../src/gate.mjs";
import { buildYumYum } from "../src/yum-yum.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusProfile } from "../src/campus-height.mjs";
const bounds = (...p) => new T.Box3(new T.Vector3(...p.slice(0, 3)), new T.Vector3(...p.slice(3)));
for (const lite of [!0, !1]) test("Aftermath / " + (lite ? "lite" : "full") + ": court turn and lawn stair apron clear at body height", () => {
 const scene = new T.Group(), after = new T.Group(), present = new T.Group(), mat = (name) => new T.MeshStandardMaterial({ name }), api = {
  scene, present, after, highRelief: !0, lite, mat, canvasMat: mat, rng: () => 0.5, sign() { }, block() { }, flat() { }, support() { }, terrainCut() { },
  box(x, y, z, w, h, d, m, yaw = 0) { const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m); return mesh.rotation.y = yaw, mesh.position.set(x, y, z), scene.add(mesh), mesh; }
 }; gateAssembly(T, api, ...gateCenter, buildGate, () => {
 }), buildYumYum(T, api), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, makeGround: !1, lite }), after.updateMatrixWorld(!0);
 const t = new T.Triangle(), vertices = [t.a, t.b, t.c], M = new T.Matrix4(), W = new T.Matrix4(), arm = bounds(-25.8, 0.087, 53.35, -25.13, 0.21, 54.1), gateBody = bounds(-25.8, 0.241, 53.35, -25.13, 1.8, 54.1), soffit = bounds(-54.9, 0.52, 18, -53.85, 3.5, 18.75), lawnBody = bounds(-54.9, 0.58, 18.76, -53.85, 2.13, 19.38);
 let armFaces = 0, leaves = 0; after.traverse((o) => {
  if (!o.isMesh) return; const metal = o.material.name === "gate stain rust", leaf = o.name.includes("Block L / after/paint/leaf"); if (!metal && !leaf) return;
  const g = o.geometry, p = g.attributes.position, ix = g.index?.array; for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
   o.isInstancedMesh ? (o.getMatrixAt(i, M), W.multiplyMatrices(o.matrixWorld, M)) : W.copy(o.matrixWorld); for (let j = 0; j < (ix?.length ?? p.count); j += 3)
    vertices.forEach((v, k) => v.fromBufferAttribute(p, ix ? ix[j + k] : j + k).applyMatrix4(W)), metal && (assert(!gateBody.intersectsTriangle(t), "arm crosses Gate turn"), arm.intersectsTriangle(t) && armFaces++), leaf && (assert(!lawnBody.intersectsTriangle(t), "vine crosses stair apron"), soffit.intersectsTriangle(t) && leaves++);
  }
 }), assert(armFaces > 0 && leaves > 0, "do not remove the arm or vines to pass");
});
