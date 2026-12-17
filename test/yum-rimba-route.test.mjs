import test from "node:test";
import assert from "node:assert/strict";
import { YUM_RIMBA_VIEW, YUM_TO_C_PATH } from "../src/yum-rimba-route.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
import { campusGroundHeight, campusSiteHeight } from "../src/campus-height.mjs";
import { cCross, top, tile } from "../src/block-l/placement.mjs";
test("Yum Yum map stop opens the high west walk and heads across the road before C", () => {
 const stop = guideArrivals({ yumRimba: YUM_RIMBA_VIEW }).find((s) => s.key === "yum-rimba");
 assert.equal(stop.supportId, "yum-south"), assert.deepEqual([stop.x, stop.z], YUM_TO_C_PATH[0]), assert(YUM_TO_C_PATH.some((p) => p[0] === cCross[0] && p[1] === cCross[1])), assert(YUM_TO_C_PATH.at(-1)[0] < -100), assert(!guideArrivals().some((n) => n.key === "yum-rimba")), assert(top + tile > campusGroundHeight(-113.1, 15.25)), assert(top + tile > campusSiteHeight("yum-c-landing") + 0.5);
});
