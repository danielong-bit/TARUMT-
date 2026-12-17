import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { nightSign, nightSignLevel, registerNightSigns } from "../src/campus-night-signs.mjs";
test("only marked signs light up; midday and 2126 turn off the modern letters", () => {
 const scene = new T.Scene(), a = new T.MeshStandardMaterial(), b = new T.MeshStandardMaterial();
 nightSign(a, 2.25, { colour: "#ffffff" }), scene.add(new T.Mesh(new T.BoxGeometry(), a), new T.Mesh(new T.BoxGeometry(), b)); const update = registerNightSigns(scene);
 update(nightSignLevel()), assert.equal(a.emissiveIntensity, 0), assert.equal(b.emissiveIntensity, 1), update(nightSignLevel({ dusk: 1 })), assert(a.emissiveIntensity > 0 && a.emissiveIntensity < 2.25), update(nightSignLevel({ night: 1 })), assert.equal(a.emissiveIntensity, 2.25), assert.equal(b.emissiveIntensity, 1), update(nightSignLevel({ night: 1, era: 1 })), assert.equal(a.emissiveIntensity, 0);
}), test("tag and base fixture intensity survive standard cloning without global style changes", () => {
 const original = nightSign(new T.MeshStandardMaterial(), 1.55, { colour: "#ffe1a8", base: 0.68 }), scene = new T.Scene(), copy = original.clone(); scene.add(new T.Mesh(new T.BoxGeometry(), copy));
 const update = registerNightSigns(scene); update(1), assert.equal(copy.emissiveIntensity, 1.55), assert.equal(original.emissiveIntensity, 0.68), update(0), assert.equal(copy.emissiveIntensity, 0.68);
}), test("Arena night fixtures are batched and their warm and cool emitters switch off independently of concrete", async () => {
 const { buildArena } = await import("../src/arena.mjs"), scene = new T.Scene(), arena = buildArena(T, { scene, lite: !0, block() { }, support() { } }), lenses = /* @__PURE__ */ new Map();
 arena.traverse((o) => { o.material?.userData.campusNightSign && lenses.set(o.material.name, o); });
 const cool = lenses.get("Arena / cool corridor lenses"), warm = lenses.get("Arena / warm lower recess lenses");
 assert(cool?.isInstancedMesh && warm?.isInstancedMesh), assert(cool.count > warm.count); const update = registerNightSigns(scene);
 update(nightSignLevel({ night: 1 })), assert(cool.material.emissiveIntensity > warm.material.emissiveIntensity && warm.material.emissiveIntensity > 0), update(nightSignLevel({ night: 1, era: 1 })), assert.equal(cool.material.emissiveIntensity, 0), assert.equal(warm.material.emissiveIntensity, 0), update(nightSignLevel()), assert.equal(cool.material.emissiveIntensity, 0), assert.equal(warm.material.emissiveIntensity, 0);
});
