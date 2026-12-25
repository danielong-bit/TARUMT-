import {vehicleRoadGrade} from "./vehicle-road-grade.mjs";
import {createRoadTransitions} from "./road-transition-grade.mjs";
import {fitDtarSouthToe,insideDtarSouthToe} from "./dtar-south-toe-grade.mjs";
import { cpusBGrade } from "./cpus-block-b.mjs";
import { blockAWalkGrade } from "./block-a-grade.mjs";
import { rimbaFooting } from "./rimba-footing.mjs";
import { insideRimbaEastToe, rimbaEastToeFoot, rimbaEastToeLevel } from "./rimba-east-toe.mjs";
import { eastTerraceHeight, EAST_REFINEMENTS } from "./campus-packs/east-profile.mjs";
import { createGradeField, smooth } from "./grade-field.mjs";
import { arenaCourtHeight, COURT_BENCH } from "./arena-court-grade.mjs";
import { terrainAvailable, macroHeight } from "./campus-dem.mjs";
import { malinjaHeight } from "./campus-packs/malinja-profile.mjs";
const GATE_DATUM = Object.freeze({ x: -19.04, z: 53.38 });
import { blockLPads, roadApron } from "./block-l/placement.mjs";
import { blockLFrontageGrade, frontageGradeBand } from "./block-l/frontage-grade.mjs";
import { yumApproachGrade } from "./block-l/grade.mjs";
const footprints = [
 ["south-full-court", -64.6, 67.66, 14.4, 20.1, 8], ["south-half-court", -67.32, 84.66, 10.4, 11.4, 7], ["south-volley", -50.66, 62.24, 12.8, 40.5, 8], ["east-workshops", 312, -21, 88, 92, 18],
 ["east-housing", 254, -119, 61, 37, 15], ["sports", 75, -115, 49, 56, 14], ["pool-apron", 70.04, -91.8, 34, 27.4, 12], ["clubhouse", 75, -69, 35, 19, 12], ["dtar", 47.5, -24.8, 38, 28, 16],
 ["library", -51.6, -72, 37, 26, 15], ["teaching-c", -88.4, 0, 29.2, 26, 15], ["teaching-d", -114.7, -39.4, 28.5, 26.6, 15], ["teaching-g", -183.3, -6.6, 33, 27, 13],
 ["west-g-landing", -186.5, 8.2, 13, 4.6, 9], ["teaching-h", -157.3, 33, 35, 23, 14], ["dk", -154, -47, 43, 48, 15], ["rimba", -113, 10.6, 15, 17, 9], ["block-b", -111.9, 31.6, 16, 17, 13],
 ["block-a", -117.3, 45, 33, 15, 14], ["ttss", -150.5, 76.5, 26, 24, 15], ["citc", -123.4, 122.74, 44, 37, 15], ...blockLPads(macroHeight)
], sitePlatformDims = Object.freeze(footprints.map(([id, x, z, w, d, feather, fitted]) => Object.freeze({ id, x, z, w, d, feather, ...fitted !== void 0 ? { y: fitted } : id === "south-full-court" ? { y: 0 } : id === "south-half-court" ? { y: -0.35 } : id === "south-volley" ? { y: 0 } : id === "block-a" || id === "block-b" ? { y: macroHeight(-114.5, 38.2) } : id === "west-g-landing" ? { y: macroHeight(-183.3, -6.6) } : id === "dtar" ? { y: macroHeight(28.5, -25.2) } : ["sports", "pool-apron", "clubhouse"].includes(id) ? { y: macroHeight(72, -91) } : {} }))), worldV7 = Object.freeze({ left: -316, right: 375, near: -145, far: 196 }), fixed = [
 { id: "gate-1", x: -15, z: 66.25, w: 80, d: 56.5, feather: 20, y: 0 }, { id: "arena", x: -3.5, z: 0, w: 53, d: 64, feather: 17, y: macroHeight(0, 0) }
];
let field = createGradeField({ base: macroHeight, datum: GATE_DATUM, pads: terrainAvailable ? [...sitePlatformDims, ...fixed] : [], edge: { x: 30, z: 0, w: 730, d: 400, feather: 95 }, localCuts: [] });
function configureCampusCuts(localCuts) {
 return field = createGradeField({ base: macroHeight, datum: GATE_DATUM, pads: terrainAvailable ? [...sitePlatformDims, ...fixed] : [], edge: { x: 30, z: 0, w: 730, d: 400, feather: 95 }, localCuts }), field;
}
// Level the five internal bays across their full width, including the
// outside roof posts. Blend into the court bank behind the back rail.
const busPad = {x:-78.2,z:79.56,w:5.6,d:38.4};
function busApron(x,z,h) {
 const dx=Math.abs(x-busPad.x)-busPad.w/2, dz=Math.abs(z-busPad.z)-busPad.d/2;
 const base = dx>=3.1 || dz>=6 ? h : h+(-2.56-h)*(1-smooth(dx/3.1))*(1-smooth(dz/6));
 // The two game footpaths from the basketball courts cross this bank.
 // The old 3.1-unit feather exceeded the walker's .8 grade limit and
 // silently blocked both directions. Keep the pads, kerbs, seats and
 // roof footings level; change only these east-side approach strips.
 const toe=-76.08, head=-72.1;
 if (x<=toe || x>=head || z<64 || z>86) return base;
 const beyond=Math.min(Math.max(66.1-z,z-69.0,0),Math.max(77.7-z,z-84.0,0));
 if(beyond>=1.8) return base;
 const t=easedFall(x-toe,head-toe,.12);
 // Sample the upper endpoint, not the already-changing raw grade underfoot:
 // otherwise the underlying bank adds to the ramp's slope midway across.
 const link=-2.56+(field.profile(head,z)+2.56)*t;
 return base+(link-base)*(1-smooth(beyond/1.8));
}
const hallRun = { start: 18.7, end: 28.5, z: -24.82, half: 2.4, shoulder: 7.5 }, groundGradeRefinements = Object.freeze([...sitePlatformDims, ...EAST_REFINEMENTS, busPad, COURT_BENCH, frontageGradeBand, { x: 23.6, z: -24.82, w: 9.8, d: 4.8 }, { x: 23.6, z: -24.82, w: 9.8, d: 19.8 }]);
function hallApproach(x, z, y) {
 if (!terrainAvailable || x <= hallRun.start || x >= hallRun.end || Math.abs(z - hallRun.z) >= hallRun.half + hallRun.shoulder) return y;
 const t = (x - hallRun.start) / (hallRun.end - hallRun.start), eased = 0.76 * t + 0.24 * smooth(t), base = field.padLevel("arena") ?? 0, level = base + eased * ((field.padLevel("dtar") ?? 0) - base), mask = 1 - smooth((Math.abs(z - hallRun.z) - hallRun.half) / hallRun.shoulder);
 return y + (level - y) * mask;
}
const malinjaBase = field.profile(-94.85, 140.05), yumArenaLevel = field.padLevel("arena") ?? 0, blockLRoadField = createGradeField({
 base: macroHeight, datum: GATE_DATUM, pads: terrainAvailable ? [...sitePlatformDims.map((p) => ["yum-yum", "yum-rear"].includes(p.id) ? { ...p, y: roadApron } : p), ...fixed] : [],
 edge: { x: 30, z: 0, w: 730, d: 400, feather: 95 }, localCuts: []
});
function blockLRoadDatum(x, z, y) {
 if (x <= -42.45 || x >= -27 || z <= -35 || z >= 42) return y; const w = smooth((x + 42.45) / 1.47) * (1 - smooth((x + 28) / 1)) * smooth((z + 35) / 7) * (1 - smooth((z - 35) / 7));
 return y + (blockLRoadField.profile(x, z) - y) * w;
}
const RIMBA_RUN = Object.freeze({ north: 18.5, south: 23.7 });
function easedFall(distance, length, shoulder) {
 const s = Math.min(shoulder, length * 0.5), d = Math.min(distance, length - distance), part = (d < s ? 0.5 * d * d / s : d - 0.5 * s) / (length - s); return distance < length / 2 ? part : 1 - part;
}
function rimbaLink(x, z, y) {
 const { north, south } = RIMBA_RUN; if (x <= -124 || x >= -103 || z <= north || z >= south) return y; const west = smooth((x + 124) / 2.55) * smooth((-119.75 - x) / 0.31);
 if (west < 1 && x > -123 && z > 19.1 && z < 23.1) {
  const start2 = field.profile(x, 19.1), end2 = field.profile(x, 23.1), link = start2 + (end2 - start2) * easedFall(z - 19.1, 4, 0.2); y += (link - y) * (1 - smooth(Math.max(-121 - x, x + 105) / 2));
 }
 if (west === 0) return y; const start = field.profile(x, north), end = field.profile(x, south), walk = start + (end - start) * easedFall(z - north, south - north, 0.9); return y + (walk - y) * west;
}
// Level the full carriageway, including the outside of the two return
// bends. A common datum for the pavement, terrain and mover avoids a lip.
function dtarDriveGrade(x, z, y) {
 if (x <= 16 || x >= 93 || z <= -48 || z >= 32) return y;
 const north = smooth((x - 16) / 6) * smooth((-34 - z) / 4.5);
 const turn = smooth((z + 15) / 6);
 const east = smooth((x - 66 + 5 * turn) / 1.5) * smooth((1 - z) / 4);
 const courts = smooth((x - 56) / 5) * smooth((z + 11.8) / 3.7) * smooth((32 - z) / 5);
 const hillside = smooth((z + 24) / 16);
 const width = 13 + 5 * hillside;
 const weight = Math.max(north, east, courts) * smooth((z + 48) / 3) * smooth((74 + width - x) / width);
 if (!weight) return y;
 const hall = field.padLevel("dtar"), approach = hall - .82 * smooth((29 - x) / 7);
 // Finish the descent on the straight, before turning towards Gate 6.
 const grade = approach + (COURT_BENCH.y - approach) * smooth((z + 31) / 14);
 // Ease onto the steep hillside beyond the outer shoulder.
 const bank = Math.min(Math.max(0, y - grade), .42 * Math.max(0, x - 74));
 return y + (grade + bank * hillside - y) * weight;
}
function combinedGrade(x, z, y) {
 terrainAvailable && (y = yumApproachGrade(x, z, y, field.profile)), terrainAvailable && (y = blockLFrontageGrade(x, z, blockLRoadDatum(x, z, rimbaLink(x, z, y)), yumArenaLevel)), terrainAvailable && (y = blockAWalkGrade(x, z, y, field.profile)), terrainAvailable && (y = cpusBGrade(x, z, y, field.profile));
 // Blend the Arena shoulder into the level Gate 1 box junction along
 // the approach axis, keeping the higher building pad intact.
 if(terrainAvailable&&x>-43&&x<-15&&z>20&&z<40){
  const approach=-(x+19.04)*Math.sin(.559)-(z-53.38)*Math.cos(.559);
  const weight=smooth((x+43)/3)*smooth((-15-x)/5)*smooth((z-20)/6)*smooth((40-z)/2);
  const shoulder=roadApron+(yumArenaLevel-roadApron)*smooth((x+39.55)/8.78);
  const ramp=shoulder*smooth((approach-17)/13);
  y+=(ramp-y)*weight;
 }
 const h = hallApproach(x, z, terrainAvailable ? arenaCourtHeight(x, z, eastTerraceHeight(x, z, y)) : y); return terrainAvailable ? malinjaHeight(x, z, busApron(x,z,dtarDriveGrade(x,z,h)), malinjaBase) : h;
}
const rawVehicleGrade=(x,z)=>combinedGrade(x,z,field.profile(x,z));
const baselineProfile = (x,z) => {const y=rawVehicleGrade(x,z);return terrainAvailable?vehicleRoadGrade(x,z,y):y;};
const roadTransitions=createRoadTransitions(baselineProfile);
const roadCampusProfile=(x,z)=>{const y=baselineProfile(x,z);return terrainAvailable?roadTransitions(x,z,y):y;};
// Do not feed a local pedestrian toe into the road transition's Hermite
// endpoint sampler: that would propagate a tiny change along the road verge.
// Also do not add new whole-campus grid axes for a ~5 by 2 local grade fit.
// The existing adaptive terrain tessellation resolves this local change.
const dtarDatum=field.padLevel("dtar")??0;
const campusProfile=(x,z)=>{const y=roadCampusProfile(x,z);return terrainAvailable?fitDtarSouthToe(x,z,y,dtarDatum,roadCampusProfile):y;};
const toeDelta=(x,z)=>terrainAvailable&&insideDtarSouthToe(x,z)?campusProfile(x,z)-roadCampusProfile(x,z):0;
// For the road-only differential inspection, include the same independent
// toe correction on both sides; retain the original road endpoint profile.
const baselineCampusProfile=(x,z)=>baselineProfile(x,z)+toeDelta(x,z);
const campusGroundHeight = (x, z) => {
 const y = field.footing(x, z); if (y === null) return null; const raw = combinedGrade(x,z,y),g=terrainAvailable?roadTransitions(x,z,vehicleRoadGrade(x,z,raw))+toeDelta(x,z):raw;
 return terrainAvailable ? insideRimbaEastToe(x, z) ? rimbaEastToeFoot(x, z, g, rimbaEastToeLevel(campusProfile)) : rimbaFooting(x, z, g) : g;
}, campusSiteHeight = (id) => field.padLevel(id) ?? 0;
export { GATE_DATUM, RIMBA_RUN, baselineCampusProfile, campusGroundHeight, campusProfile, campusSiteHeight, configureCampusCuts, groundGradeRefinements, malinjaBase, sitePlatformDims, terrainAvailable, worldV7 };
