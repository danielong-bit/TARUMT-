import test from "node:test";
import assert from "node:assert/strict";
import { placeWater, WET_AREAS, updateWetPatchOpacity, prepareWetPatchMaterials } from "../src/surface-water.mjs";
import { campusProfile } from "../src/campus-height.mjs";
test("Gate puddles stay unchanged; Bayu puddles follow the raised colonnade", () => {
 const gate = placeWater(campusProfile, WET_AREAS[0], 0.116); assert.equal(gate.y, 0.116); const bayu = placeWater(campusProfile, WET_AREAS[8], 0.116); assert.ok(bayu.y > 0.89 && bayu.y < 0.92);
 const mirror = placeWater(campusProfile, [1.37, 14.85, 7.64, 2.92], 0.138); assert.ok(Math.abs(mirror.y - bayu.y - 0.022) < 1e-7);
}), test("Steep footprints, interior humps and missing ground cannot draw floating mirrors", () => {
 const area = [0, 0, 4, 4]; for (const get of [(x, z) => x * 0.25, (x, z) => Math.abs(x) === 1 && z === 0 ? 0.09 : 0, (x, z) => x === -2 && z === 0 ? null : 0])
  assert.equal(placeWater(get, area, 0.02), null);
 assert.ok(WET_AREAS.slice(5, 8).every((area2) => placeWater(campusProfile, area2, 0.116) === null));
}), test("The fitted east sports court does not inherit a legacy road puddle", () => {
 assert(!WET_AREAS.some(([x, z]) => x === 37 && z === 13));
});

test("Wet decals cull only zero opacity and preparation restores invisible state",async()=>{
 const a={visible:true,material:{opacity:0,depthWrite:false}},b={visible:true,material:{opacity:0,depthWrite:false}};
 updateWetPatchOpacity([a,b],0);assert.equal(a.visible,false);assert.equal(b.visible,false);
 updateWetPatchOpacity([a,b],.000001);assert.equal(a.visible,true);assert.equal(a.material.opacity,.000001);
 updateWetPatchOpacity([a],0);assert.equal(a.visible,false);
 await prepareWetPatchMaterials([a,b],async()=>{assert.equal(a.visible,true);assert.equal(b.visible,true);});
 assert.equal(a.visible,false);assert.equal(b.visible,true);assert.equal(a.material.opacity,0);assert.equal(a.material.depthWrite,false);
 await assert.rejects(()=>prepareWetPatchMaterials([a,b],async()=>{throw Error("cancelled");}));assert.equal(a.visible,false);assert.equal(b.visible,true);
});
