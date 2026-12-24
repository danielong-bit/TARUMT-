import test from "node:test";
import assert from "node:assert/strict";
import { createWalkCaptions, deferredWalkNotice } from "../src/walk-captions.mjs";
import { resolveCampusZone } from "../src/campus-pack-proof.mjs";
const zones = [
 { id: "roads-campus", bounds: [-253, -144, 381, 144], displayName: "Campus access \xB7 approximate alignment" }, { id: "hall", bounds: [2, 2, 4, 4], displayName: "Hall" }
], lane = { x: 1, z: 1, supportId: "ground" }, hall = { x: 3, z: 3, supportId: "ground" };
function rig() { const world = [], zonesSeen = []; return { captions: createWalkCaptions(zones, (text, ms) => world.push([text, ms]), (text) => zonesSeen.push(text)), world, zonesSeen }; }
test("G travel, settling, and Previous spot each announce only the chosen place", () => {
 const { captions: c, world, zonesSeen } = rig(); for (const [p, name] of [[lane, "Red Bricks"], [hall, "Hall entry"], [lane, "Previous spot"]])
  c.arrive(p, name), c.sample(p), c.sample(p);
 assert.deepEqual(world, [["Red Bricks", 1900], ["Hall entry", 1900], ["Previous spot", 1900]]), assert.deepEqual(zonesSeen, [null, null, null]), assert.equal(resolveCampusZone(zones, 1, 1).id, "roads-campus", "pack metadata stays intact");
}), test("actual room entry announces once, walking out clears it, coming back announces again", () => {
 const { captions: c, world, zonesSeen } = rig(); for (const p of [lane, hall, hall, lane, lane, hall, hall]) c.sample(p);
 assert.deepEqual(zonesSeen, ["Hall", null, "Hall"]), assert.deepEqual(world, []);
}), test("same X/Z on different supported floors has distinct captions, including after G", () => {
 for (const [from, to, expected] of [
  ["citc-ground", "citc-east-gallery", /CITC · Level 1/], ["sc-tutorial-room", "sc-tutorial-step-12", /Illustrative/], ["east-se108-left", "east-se108a", /Materials/],
  ["arena.sky-field", "arena.flight.1", /Game stair/]
 ]) {
  const { captions: c, world, zonesSeen } = rig(), p = { ...hall, supportId: from };
  c.arrive(p, "Stop"), c.sample(p), p.supportId = to, c.sample(p), c.sample(p), assert.deepEqual(world, [["Stop", 1900]]), assert.equal(zonesSeen.length, 2), assert.equal(zonesSeen[0], null), assert.match(zonesSeen[1], expected);
 }
}), test("T and Resume still announce the timeline without replaying a room name", () => {
 const { captions: c, world, zonesSeen } = rig();
 c.arrive(hall, "Hall entry"), c.era(!0), c.sample(hall), c.era(!1), c.era(!1, 2200), assert.deepEqual(world, [["Hall entry", 1900], ["THE AFTERMATH", 2e3], ["THE PRESENT", 2e3], ["THE PRESENT", 2200]]), assert.deepEqual(zonesSeen, [null]);
});

test('first-view notice defers the actual named arrival, then publishes once after reveal',()=>{
 let blocked=true,shown=[];
 const notice=deferredWalkNotice(()=>blocked,n=>shown.push(n));
 const name={kind:'location',name:'Gate 1 Main Entrance',number:null};
 assert.equal(notice.show(name),false);assert.equal(notice.pending,true);
 assert.equal(notice.flush(),false);assert.deepEqual(shown,[]);
 blocked=false;
 assert.equal(notice.flush(),true);assert.deepEqual(shown,[name]);
 assert.equal(notice.pending,false);assert.equal(notice.flush(),false);
});
test('numbered flight chapter supersedes an unshown arrival, and warm era notices stay immediate',()=>{
 let blocked=true,shown=[];
 const notice=deferredWalkNotice(()=>blocked,n=>shown.push(n));
 const plain={kind:'location',name:'Gate 1 Main Entrance',number:null};
 const chapter={kind:'location',name:'Gate 1 Main Entrance',number:1};
 notice.show(plain);notice.show(chapter);
 blocked=false;notice.flush();
 const present={kind:'era',text:'THE PRESENT',ms:2200};
 const after={kind:'era',text:'THE AFTERMATH',ms:2200};
 assert.equal(notice.show(present),true);assert.equal(notice.show(after),true);
 assert.deepEqual(shown,[chapter,present,after]);assert.equal(notice.flush(),false);
});
