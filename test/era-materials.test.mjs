import test from "node:test";
import assert from "node:assert/strict";
import { MeshStandardMaterial } from "three";
import { eraFeatureVersion, createEraMaterials } from "../src/era-materials.mjs";
test("stable era performs no repeated material writes; intermediate and return states still update", () => {
 let writes = 0; const m = (userData = {}) => ({ userData, z: "", a: 0, set depthWrite(v) {
  writes++, this.z = v;
 }, set opacity(v) {
  writes++, this.a = v;
 } }), day = m(), after = m({ phaseOpacity: 0.6, phaseKeepTransparent: !0 }), update = createEraMaterials([day], [after]);
 assert(update(0)), assert.equal(writes, 4), assert.deepEqual([day.a, day.z, after.a, after.z], [1, !0, 0, !1]); for (let i = 0; i < 600; i++) assert.equal(update(0), !1);
 assert.equal(writes, 4), assert(update(0.25)), assert.deepEqual([day.a, day.z, after.a, after.z], [0.75, !1, 0.15, !1]), assert(update(1)), assert.deepEqual([day.a, day.z, after.a, after.z], [0, !1, 0.6, !1]), assert(update(0)), assert.equal(day.a, 1), assert.equal(writes, 16);
});

test("only opaque phase boundaries invalidate shader binding, without masking unrelated edits",()=> {
 const day=new MeshStandardMaterial(),after=new MeshStandardMaterial();
 day.userData.phaseWasOpaque=after.userData.phaseWasOpaque=true;
 const apply=createEraMaterials([day],[after]),feature=eraFeatureVersion(day);
 apply(0);const opaque=day.version;apply(.1);assert.equal(day.version,opaque+1);
 apply(.2);apply(.3);assert.equal(day.version,opaque+1);
 apply(1);assert.equal(after.transparent,false);apply(.5);assert.equal(after.transparent,true);
 apply(0);assert.equal(day.transparent,false);assert.equal(day.version,opaque+2);
 assert.equal(eraFeatureVersion(day),feature);
 day.needsUpdate=true;assert.equal(eraFeatureVersion(day),feature+1);
});
