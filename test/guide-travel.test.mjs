import test from "node:test";
import assert from "node:assert/strict";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { createGuideTravel, guideArrivals } from "../src/guide-travel.mjs";
const near = (a, b, label = "endpoint", epsilon = 1e-6) => assert.ok(Math.abs(a - b) <= epsilon, label + ": " + a + " vs " + b), at = (mover, x, z, id = "ground", bodyHeight = 1.76) => {
 const p = { bodyHeight }; return assert(mover.place(p, { x, z, id })), p;
}, fit = (ground = () => 0, surfaces = [], colliders = []) => createVerticalMover({ field: createSupportField({ ground, surfaces }), colliders }), limit = (a, b) => Math.max(Math.min(a, b), 0);
function walk(m, p, pts, stride = 0.09) {
 const trace = [{ ...p }]; for (const [x, z] of pts) {
  const x0 = p.x, z0 = p.z, n = Math.max(1, Math.ceil(Math.hypot(x - x0, z - z0) / stride)); for (let i = 1; i <= n; i++) {
   const a = { ...p }; m.move(p, (x - x0) / n, (z - z0) / n), near(p.x, x0 + (x - x0) * i / n, "X traversal"), near(p.z, z0 + (z - z0) * i / n, "Z traversal");
   const floor = m.field.at(p.x, p.z).find((s) => s.id === p.supportId);
   assert(floor, "player must remain on a registered surface"), near(p.y, floor.y, "feet contact"), assert(m.open(p.x, p.y, p.z, p.bodyHeight), "headroom"), stride <= 0.11 && assert(p.y - a.y <= 0.235001 && a.y - p.y <= 0.255001, "step height"), trace.push({ ...p });
  }
 }
 return trace;
}
test("game terrain: diagonal up and downhill at three walking rates, no accumulated altitude error", () => {
 const m = fit((x, z) => 0.07 * x - 0.035 * z - 2.45 + Math.sin(x * 0.5) * 0.36); for (const stride of [0.042, 0.1, 0.275]) {
  const p = at(m, -20, 12), start = { ...p }, trace = walk(m, p, [[11, -20], [14, -16], [35, -21], [14, -16], [11, -20], [-20, 12]], stride);
  assert(Math.max(...trace.map((v) => v.y)) - Math.min(...trace.map((v) => v.y)) > 4), near(p.y, start.y), near(p.x, start.x), near(p.z, start.z);
 }
}), test("rotated ramp gradients are world-space, including a floor below the origin", () => {
 const x = Math.sin(0.61), z = Math.cos(0.61), ground = () => null, ramp = { id: "bank", x: 0, z: 0, w: 2, d: 16, y: -0.85, yaw: 0.61, slopeX: 0.12 * x, slopeZ: 0.12 * z }, m = fit(ground, [ramp]), p = at(m, -7 * x, -7 * z, "bank"), gradient = walk(m, p, [[7 * x, 7 * z]]);
 near(p.y, -0.01), assert(gradient.every((row, i) => i === 0 || row.y > gradient[i - 1].y)), walk(m, p, [[-7 * x, -7 * z]]), near(p.y, -1.69);
}), test("two flights, one landing and a step-free return link complete a loop without a floor shortcut", () => {
 const steps = Array.from({ length: 16 }, (_, i) => ({ id: "step" + i, x: 0, z: (i + 0.5) * 0.31 + (i >= 8 ? 1.12 : 0), w: 1.8, d: 0.31, y: -2.4 + 0.07625 * (i + 1) })), len = 16 * 0.31 + 1.12, m = fit(() => null, [
  { id: "start", x: 2, z: -1, w: 6, d: 2, y: -2.4 }, { id: "mid", x: 0, z: 8 * 0.31 + 0.56, w: 1.8, d: 1.12, y: -2.4 + 8 * 0.07625 }, ...steps,
  { id: "end", x: 2, z: len + 1, w: 6, d: 2, y: -2.4 + 16 * 0.07625 }, { id: "alternate", x: 4, z: len / 2, w: 1.8, d: len, y: -2.4 + 8 * 0.07625, slopeZ: 16 * 0.07625 / len }
 ]); for (const stride of [0.043, 0.094, 0.251, 0.55]) {
  const p = at(m, 0, -1, "start"), trace = walk(m, p, [[0, len + 1]], stride);
  near(p.y, -2.4 + 1.22), stride < 0.3 && assert.deepEqual([...new Set(trace.map((v) => v.supportId))], ["start", ...steps.slice(0, 8).map((s) => s.id), "mid", ...steps.slice(8).map((s) => s.id), "end"]);
  const back = walk(m, p, [[0, -1]], stride); assert(back.every((v, i) => !i || v.y <= back[i - 1].y + 1e-6)); const alt = walk(m, p, [[4, -1], [4, len + 1], [0, len + 1], [0, -1]], stride);
  assert(alt.some((q) => q.supportId === "alternate")), near(p.y, -2.4), near(p.z, -1);
 }
}), test("sudden drops and voids stop forward and diagonal movement without warping under a deck", () => {
 for (const low of [null, -0.31, -9, -130]) {
  const m = fit((x) => x < 1.7 ? 2.3 : low), p = at(m, 0, 0);
  if (m.move(p, 13, 0), near(p.y, 2.3), assert(p.x < 1.7 && p.x >= 1.58), m.move(p, 3, 0.8), near(p.y, 2.3), assert(p.x < 1.7), near(p.z, 0.8), low !== null) {
   const q = at(m, 2.8, 0); m.move(q, -5, 0), near(q.y, low), assert(q.x >= 1.7);
  }
 }
}), test("stacked levels: same x,z represents three legal supports; one wall blocks only its own floor", () => {
 const m = fit( () => -2, [{ id: "bridge", x: 0, z: 0, w: 12, d: 4, y: 1.4 }, { id: "roof", x: 0, z: 0, w: 12, d: 4, y: 7.92 }], [{ x: 0, z: 0, w: 0.05, d: 4, minY: 1.4, maxY: 4.12 }] );
 for (const [id, y] of [["ground", -2], ["bridge", 1.4], ["roof", 7.92]]) {
  const p = at(m, -3, 0, id);
  m.move(p, 6, 0), near(p.y, y), assert.equal(p.supportId, id), id === "bridge" ? assert(p.x < -0.33) : near(p.x, 3), id === "roof" && (m.move(p, 12, 0), near(p.y, y), assert(p.x <= 6.0001));
 }
});
const node = (key, x, z, extra = {}) => ({ key, site: "Test site", detail: "Walk", label: "Public walk", supportId: "ground", x, z, yaw: 0, pitch: 0.12, ...extra }), make = (m, p, rows, view = { yaw: 1.2, pitch: -0.1, crouched: !1 }) => createGuideTravel({ mover: m, player: p, readView: () => view, nodes: rows });
test("teleport is by allow-listed ID only; UI, bad coordinates, floor mismatches and walls cannot alter the player", () => {
 const m = fit(() => 2.6, [], [{ x: 3, z: 0, w: 2, d: 2 }]), p = at(m, -2, 0), start = { ...p }, t = make(m, p, [node("safe", 7, 5), node("blocked", 3, 0), node("wrong", 7, 4, { y: 0 }), node("gone", 7, 4, { supportId: "missing" }), node("outside", -400, 0)]);
 assert.equal(t.hasPrevious(), !1), assert.equal(t.back(), null); for (const k of ["blocked", "gone", "wrong", "outside", "undefined", "constructor", "__proto__", null, { x: 7, z: 5 }, [7, 5], 7])
  assert.equal(t.ready(k), !1), assert.equal(t.jump(k), null), assert.deepEqual(p, start);
 assert.throws(() => make(m, p, [node("a", 1, 1), node("a", -5, 2)]), /duplicate/), assert.throws(() => make(m, p, [node("nan", Number.NaN, 1)]), /Invalid/); const r = t.jump("safe");
 near(r.y, 2.6), assert.equal(r.supportId, "ground"), assert(t.hasPrevious()); const a = { ...p }; assert.equal(t.jump("blocked"), null), assert.deepEqual(p, a); const ret = t.back();
 assert.deepEqual(p, start), near(ret.yaw, 1.2), near(ret.pitch, -0.1), assert.equal(t.back(), null);
}), test("a legal point with no landing pad, a blocked first stride, and an unmodeled roof remain unavailable", () => {
 const shelf = { id: "thin", x: 4, z: 0, w: 0.35, d: 5, y: 3.7 }, m = fit(() => 0, [shelf], [{ x: 7, z: -0.85, w: 3, d: 0.09 }]), p = at(m, -2, 0), t = make(m, p, [node("shelf", 4, 0, { supportId: "thin" }), node("wall", 7, 0), node("roof", 20, 0, { supportId: "arena.sky-field" })]);
 for (const key of ["shelf", "wall", "roof"]) assert.equal(t.ready(key), !1);
 assert.equal(guideArrivals({}).some((n) => n.key === "arena-roof"), !1), assert.equal(guideArrivals({ roof: { id: "arbitrary" } }).some((n) => n.key === "arena-roof"), !1);
}), test("explicit roof requires registered support and a matching height; return preserves original floor at same coordinates", () => {
 const roof = { id: "arena.sky-field", x: 0, y: 20.53, z: 0, w: 11, d: 12, yaw: 0, pitch: 0 }, points = guideArrivals({ roof }).filter((n) => n.key === "arena-roof");
 for (const pad of [null, { ...roof, y: 0.05 }, { ...roof, y: 19.9 }, roof]) {
  const m = fit(() => 0.04, pad ? [pad] : []), p = at(m, 0, 0), initial = { ...p }, t = make(m, p, points); assert.equal(t.ready("arena-roof"), pad === roof); const next = t.jump("arena-roof");
  pad === roof ? (near(next.y, 20.53), assert.equal(p.supportId, roof.id), m.move(p, 0, -2), assert(t.back())) : assert.equal(next, null), assert.deepEqual(p, initial);
 }
}), test("snapshot fallback never silently selects an alternate floor; valid crouch and look return exactly", () => {
 let origin = 1.18;
 const m = fit((x) => x < 0 ? origin : 0, [], [{ x: -3, z: 0, w: 3, d: 3, minY: 2.52, maxY: 4 }]), p = at(m, -3, 0, "ground", 1.18), saved = { ...p }, t = make(m, p, [node("public", 5, 4)], { yaw: 0.35, pitch: -0.28, crouched: !0 });
 assert(t.jump("public")), assert.equal(p.bodyHeight, 1.76); const stay = { ...p }; for (const changed of [null, 1.2, 1.7, -5])
  origin = changed, assert.equal(t.back(), null), assert.deepEqual(p, stay), assert(t.hasPrevious());
 origin = 1.18; const q = t.back(); assert.equal(q.crouched, !0), near(q.pitch, -0.28), near(q.yaw, 0.35), assert.deepEqual(p, saved);
}), test("rapid jump/return cycles keep a deterministic pose and world-space mutable state outside the travel module", () => {
 const m = fit((x, z) => 0.04 * x + 0.01 * z), p = at(m, 0, 0); p.era = "after", p.bag = ["not affected"]; const t = make(m, p, [node("remote", 122, -32), node("other", -14, 35)]);
 for (let i = 0; i < 80; i++)
  assert(t.jump(i % 2 ? "remote" : "other")), m.move(p, 0, -0.04), assert(t.back()), near(p.x, 0), near(p.y, 0), near(p.z, 0), assert.equal(p.era, "after"), assert.deepEqual(p.bag, ["not affected"]);
}), test("Map never offers the D108 arrival without the authored room support ID", () => {
 assert.equal(guideArrivals().some((n2) => n2.key === "d108"), !1), assert.equal(guideArrivals({ d108: { id: "highestFloor" } }).some((n2) => n2.key === "d108"), !1);
 const n = guideArrivals({ d108: { id: "d108-gallery", x: -117.306, z: -35.59, yaw: -Math.PI / 2, pitch: -0.055 } }).find((n2) => n2.key === "d108");
 assert.equal(n.supportId, "d108-gallery"), assert.equal(n.label, "D108 \xB7 BIM Centre");
}), test("The optional tutorial example is a second SC stop only with the exact registered support", () => {
 assert.equal(guideArrivals().some((n) => n.key === "sc-tutorial"), !1), assert.equal(guideArrivals({ scTutorial: { id: "ground" } }).some((n) => n.key === "sc-tutorial"), !1);
 const nodes = guideArrivals({ scTutorial: { id: "sc-tutorial-room", x: 267.956, z: -49.259, yaw: -Math.PI / 2, pitch: 0.14 } });
 assert.equal(nodes.find((n) => n.key === "sc-tutorial").supportId, "sc-tutorial-room"), assert.equal(nodes.find((n) => n.key === "sc").site, nodes.find((n) => n.key === "sc-tutorial").site);
}), test("DK6 preserves its separate 2023 label and requires its own hall support", () => {
 const configured = { id: "dk6-front", x: -162.5256, z: -60.065, yaw: -1.323, pitch: -0.078 }, skip = guideArrivals({ dk6: { ...configured, id: "dk2-front" } }).some((n) => n.key === "dk6");
 assert.equal(skip, !1); const dk6 = guideArrivals({ dk6: configured }).find((n) => n.key === "dk6");
 assert.equal(dk6.supportId, "dk6-front"), assert.equal(dk6.site, "DK 1\u20138"), assert.equal(dk6.label, "DK 6 \xB7 2023");
}), test("SE108 requires the distinct upper studio floor and leaves SE004 unchanged", () => {
 const candidate = { id: "east-se108-left", x: 331.77288, z: -37.26768, yaw: 0.843, pitch: -0.087 }, base = guideArrivals(), invalid = guideArrivals({ se108: { ...candidate, id: "east-se-landing" } });
 assert.deepEqual(invalid, base); const all = guideArrivals({ se108: candidate }); assert.deepEqual(all.filter((n) => n.key !== "se108"), base); const se108 = all.find((n) => n.key === "se108");
 assert.equal(se108.site, "SE004"), assert.equal(se108.label, "SE108 \xB7 Studio"), assert.equal(se108.supportId, "east-se108-left");
}), test("Yum Yum exposes a separately gated crossing, not a teleport into the slope", () => {
 assert(!guideArrivals().some((x) => x.key === "yum-crossing")); const stops = guideArrivals({ yumCrossing: !0 }).filter((x) => x.site === "Yum Yum");
 assert.deepEqual(stops.map((x) => [x.key, x.supportId]), [["yum-yum", "yum-foyer"], ["yum-crossing", "ground"]]); const p = at(fit(), -44, 15), m = fit(), t = make(m, p, stops);
 assert(t.ready("yum-crossing")), assert(t.jump("yum-crossing")), near(p.x, -38.95), assert(t.back()), near(p.x, -44);
});

test("Swimming Pool appears only with configured dry-ground arrivals, each has a separate safe ID and preserves return",()=>{
 const deck={id:'ground',x:77.42,z:-81.77,yaw:.64,pitch:-.14};
 const parking={id:'ground',x:46.8,z:-91,yaw:0,pitch:-.06};
 assert(!guideArrivals().some(n=>n.key==='swimming-pool'));
 assert(!guideArrivals({pool:{...deck,id:'water'}}).some(n=>n.key==='swimming-pool'));
 const nodes=guideArrivals({pool:deck,poolParking:parking}).filter(n=>n.site==='Swimming Pool');
 assert.deepEqual(nodes.map(n=>n.key),['swimming-pool','pool-parking']);
 assert(nodes.every(n=>n.supportId==='ground'));
 const mover=fit(()=>2.6,[],[{x:70.04,z:-91.8,w:10.76,d:17.48}]),p=at(mover,10,12),start={...p};
 const travel=make(mover,p,nodes);for(const n of nodes){assert(travel.ready(n.key));const q=travel.jump(n.key);assert(q);near(q.x,n.x);near(q.z,n.z);assert(travel.back());assert.deepEqual(p,start);}
});

test("Hostel map arrival is optional and tied to the validated exterior ground",()=>{
 assert(!guideArrivals().some(n=>n.key==='hostel'));
 assert(!guideArrivals({hostel:{id:'roof'}}).some(n=>n.key==='hostel'));
 const node=guideArrivals({hostel:{id:'ground',x:246,z:-116.6,yaw:-.535,pitch:-.095}}).find(n=>n.key==='hostel');
 assert.equal(node.site,'Hostels');assert.equal(node.supportId,'ground');
});

test('mapped gates 2,4,5,6 gain ground-level arrival candidates only when their terrain is active',()=>{
 for(const n of [2,4,5,6]){
  assert(!guideArrivals().some(p=>p.key==='gate-'+n));
  const node=guideArrivals({gateWayfinding:true}).find(p=>p.key==='gate-'+n);
  assert.equal(node.supportId,'ground');assert.equal(node.site,'Gate '+n);
  assert([node.x,node.z,node.yaw,node.pitch].every(Number.isFinite));
 }
});
