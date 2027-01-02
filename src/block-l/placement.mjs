export const juiceStall=Object.freeze([5,-53.812,-19.575,2.42,0]);
// Service bay on the north wall. Leave the east entrance and centre aisle open.
export const washBay=Object.freeze({x:-48.41,z:-20.64,binX:-47.04,binZ:-20.47});
const anchor = Object.freeze([-49.75, 6.16]), roadApron = 0.2, top = -0.85, tile = 0.132, branch = Object.freeze({
 cPad: [-69.4, 4.36, 9, 10.7, 4.4], yardPad: [-57.14, 25.44, 6, 1.8, 5.2],
 // Keep the two unequal rectangles: a single wider pad distorts the C slope.
 front: [-48.87, 3.42, 16.32, 34.04, 7.5], rear: [-53.25, -14.86, 16.5, 17.4, 6.25]
}), blockLPads = (sample) => [
 ["yum-yum", ...branch.front, top], ["yum-rear", ...branch.rear, top], ["yum-c-landing", ...branch.cPad, sample(-88.4, 0)], ["yum-yard-landing", ...branch.yardPad, sample(-59.04, 23.72)]
], riseWest = Object.freeze({ id: "yum-west", x: -60.965, z: 8.11, w: 7.87, d: 2.32 }), riseYard = Object.freeze({ id: "yum-yard", x: -55.77, z: 22.49, w: 2.04, d: 4.1 }), threshold = Object.freeze({ x: -42.48, z: 17.45, yaw: 0.69, pitch: 0.115, supportId: "yum-foyer" }), bayuRoof = Object.freeze({ x: -35.84, z: 7.1, angle: 0.193, scale: 0.678 }), mainCross = Object.freeze([-36.2, 7.33]), cCross = Object.freeze([-70.91, 2.65]), forecourt = Object.freeze([[-40.78, 8.06], [-41.45, 7.7], [-43.51, 7.23], [-44.49, 7.1], [-46.29, 6.04], [-49.75, 6.16], [-54.12, 5.87], [-55.42, 7.35], [-56.54, 8.11]]), cLeg = Object.freeze([[-74.5, -0.34], [-74.04, -0.34], [-74.04, 2.65], cCross, [-66.87, 3.15], [-66.97, 8.11], [-65.05, 8.11]]), arenaLeg = Object.freeze([forecourt[0], mainCross, [-31.54, 6.11], [-30.3, 6], [-30.3, 0], [-26.8, 0]]);
export { anchor, arenaLeg, bayuRoof, blockLPads, branch, cCross, cLeg, forecourt, mainCross, riseWest, riseYard, roadApron, threshold, tile, top };
