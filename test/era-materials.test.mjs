import test from "node:test";
import assert from "node:assert/strict";
import { createEraMaterials } from "../src/era-materials.mjs";
test("stable era performs no repeated material writes; intermediate and return states still update", () => {
 let writes = 0; const m = (userData = {}) => ({ userData, z: "", a: 0, set depthWrite(v) {
  writes++, this.z = v;
 }, set opacity(v) {
  writes++, this.a = v;
 } }), day = m(), after = m({ phaseOpacity: 0.6, phaseKeepTransparent: !0 }), update = createEraMaterials([day], [after]);
 assert(update(0)), assert.equal(writes, 4), assert.deepEqual([day.a, day.z, after.a, after.z], [1, !0, 0, !1]); for (let i = 0; i < 600; i++) assert.equal(update(0), !1);
 assert.equal(writes, 4), assert(update(0.25)), assert.deepEqual([day.a, day.z, after.a, after.z], [0.75, !1, 0.15, !1]), assert(update(1)), assert.deepEqual([day.a, day.z, after.a, after.z], [0, !1, 0.6, !1]), assert(update(0)), assert.equal(day.a, 1), assert.equal(writes, 16);
});
