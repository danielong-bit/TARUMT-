import test from "node:test";
import assert from "node:assert/strict";
import { citcSteps, citcSound, citcFloorCaption } from "../src/campus-packs/citc-coordinates.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
test("CITC audio follows its room or actual walking support; no repeated label down the stair", () => {
 const outside = { roof: 0, surface: "asphalt", tree: 1 }; assert.equal(citcSound("ground", outside), outside), assert.equal(citcSound("citc-exterior", outside), outside);
 for (const id of ["citc-ground", "citc-east-gallery", "citc-entry-mezzanine", ...citcSteps().map((a) => a.id)])
  assert.deepEqual(citcSound(id, outside), { roof: 0.94, surface: "tile", tree: 1 });
 assert.equal(citcFloorCaption("citc-ground").id, "citc-g"), assert.equal(citcFloorCaption("citc-east-gallery").id, "citc-l1"), assert.equal(citcFloorCaption("citc-half-landing"), null);
}), test("Map offers separate CITC entrance, verified atrium and Level 1 positions if built", () => {
 const n = guideArrivals({ citc: { id: "citc-east-gallery", x: -109.74, z: 122.09, yaw: Math.PI / 2, pitch: -0.19 } }).filter((n2) => n2.site === "CITC");
 assert.deepEqual(n.map((n2) => n2.supportId), ["ground", "citc-ground", "citc-east-gallery"]), assert.equal(guideArrivals().filter((n2) => n2.site === "CITC").length, 1);
});
