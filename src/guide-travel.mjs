import { citcInset } from './citc-setback.mjs';
import { threshold as yum } from "./block-l/placement.mjs";
import { RIMBA_ARRIVAL } from "./campus-packs/rimba.mjs";
const STAND = 1.76, LOW = 1.18, valid = Number.isFinite, TOL = 1e-5, freezeList = (rows) => Object.freeze(rows.map((item) => Object.freeze(item)));
function guideArrivals({ v9 = !1, gateWayfinding = false, gate, gateYaw, melati, roof = null, west = null, citc = null, citcSetback = false, citcExterior = false, d108 = null, dk2 = null, dk6 = null, scTutorial = null, se108 = null, yumCrossing = !1, sports = null, malinja = null, streetStart = null, ttss = null, blockA = null, blockB = null, blockC = null, dkWalk = null, yumRimba = null, gate7 = null, vtar = null, heritage = null, pool = null, poolParking = null, hostel = null } = {}) {
 const nodes = [], add = (key, site, detail, x2, z2, yaw2, pitch2 = 0, supportId = "ground", label = site, y = void 0) => {
  nodes.push({ key, site, detail, label, x: x2, z: z2, yaw: yaw2, pitch: pitch2, supportId, ...y === void 0 ? {} : { y } });
 };
 streetStart && add("malinja-start", "Jalan Malinja", "Junction \xB7 street start", streetStart.x, streetStart.z, streetStart.yaw, streetStart.pitch), blockC && add("block-c", "Block C", "West court \xB7 outdoor approach", ...blockC.p, blockC.yaw, blockC.pitch), blockB && add("block-b", "Block B", "Covered west entrance \xB7 exterior", ...blockB.p, blockB.yaw, blockB.pitch), blockA && add("block-a", "Block A", "Covered crossing \xB7 public forecourt", ...blockA.p, blockA.yaw, blockA.pitch), ttss && add("ttss", "Tun Tan Siew Sin", "Forecourt \xB7 walk up to the entrance", ...ttss.p, ttss.yaw, ttss.pitch), gate && add("gate-1", "Gate 1", "Main entrance", gate[0], gate[1], gateYaw, 0.058), v9 && roof && (add("arena-sign", "Bayu Walk", "Arena \xB7 entrance & canopy", 10.93, 54.45, 0.218, 0.334, "ground", "Arena \xB7 Entrance"), add("arena-north", "Bayu Walk", "Arena \xB7 library approach", 2.87, -57.25, 3.023, 0.396, "ground", "Arena \xB7 North"), add("track-bend", "Bayu Walk", "Sky Field \xB7 home bend", 8.78, 29.41, -0.621, 0.145, "arena.rim.s.12", "Sky Field \xB7 Bend"), add("round-tables", "Yum Yum", "Round tables \xB7 lower dining hall", -46.31, -3.75, Math.PI / 2, -0.273, "yum-hall", "Yum Yum \xB7 Dining hall"), add("coffee", "Yum Yum", "Coffee & shop \xB7 after the slope", -43.71, 11.54, 1.94, 0.03, "yum-foyer", "Yum Yum \xB7 Coffee")), add("bayu", "Bayu Walk", "Arena colonnade", 1.6, 14.85, 0.18, 0.04), roof && roof.id === "arena.sky-field" && add("arena-roof", "Bayu Walk", "Rooftop track", roof.x, roof.z, roof.yaw, roof.pitch, roof.id, roof.label || "Sky Field \xB7 Arena L6", roof.y), add("yum-yum", "Yum Yum", "Caf\xE9 & mini-mart", yum.x, yum.z, yum.yaw, yum.pitch, yum.supportId), yumRimba?.supportId === "yum-south" && add("yum-rimba", "Yum Yum", "West stairs \xB7 via Block C", ...yumRimba.p, yumRimba.yaw, yumRimba.pitch, yumRimba.supportId, "Yum Yum \xB7 Rimba route"), yumCrossing && add("yum-crossing", "Yum Yum", "Start before the slope; stairs are farther right", -38.95, 7.33, Math.PI / 2, -0.09, "ground", "Yum Yum \xB7 Before the slope"), add("library", "Library", "East forecourt \xB7 stairs to Level G", -31.707, -72.08, Math.PI / 2, 0.16), add("dtar", "DTAR", "Covered west entrance", 32.6, -20.95, -1.458, 0.055, "dtar-porch-lower"), add("red-bricks", "Red Bricks", "Block G entrance", -185.78, -21.22, -Math.PI, 0.095), west?.id === "west-g-garden" && add("garden-stairs", "Red Bricks", "Garden steps & ramp", west.x, west.z, west.yaw, west.pitch, west.id, west.label), add("gate-3", "Gate 3", "West entrance", -213.18, -24.14, -1.4, 0.07), melati && add("melati", "Taman Melati", "Covered walkway", melati[0], melati[1], -2.402, 0.01), add("sc", "Casuarina Caf\xE9", "Block SC entrance", 284.954, -40.569, 0, 0.04), scTutorial?.id === "sc-tutorial-room" && add("sc-tutorial", "Casuarina Caf\xE9", "Illustrative tutorial room", scTutorial.x, scTutorial.z, scTutorial.yaw, scTutorial.pitch, scTutorial.id, "SC \xB7 Tutorial example"), add("se004", "SE004", "Architecture gallery", 336.83184, -30.91641, 0.151, 0.055), se108?.id === "east-se108-left" && add("se108", "SE004", "2021 studio interpretation", se108.x, se108.z, se108.yaw, se108.pitch, se108.id, "SE108 \xB7 Studio"), add("sa", "FAFB", "Block SA breezeway", 301.10447, 1.15485, -0.144, 0.035), gate7?.p && add("gate-7", "Gate 7", "East campus \xB7 exterior approach", ...gate7.p, gate7.yaw, gate7.pitch, "ground"), vtar?.supportId === "ground" && add("vtar-front", "VTAR", "Exterior \xB7 forecourt", ...vtar.p, vtar.yaw, vtar.pitch, vtar.supportId, "VTAR \xB7 Exterior"), add("citc", "CITC", "Cyber Centre entrance", ...citcInset(-99.8,120,citcSetback), Math.PI / 2, 0.03, citcExterior ? 'citc-exterior' : 'ground'), citc?.id === "citc-east-gallery" && add("citc-atrium", "CITC", "Ground floor \xB7 computer labs", ...citcInset(-113.32,122.09,citcSetback), Math.PI / 2, 0.042, "citc-ground", "CITC \xB7 Atrium"), citc?.id === "citc-east-gallery" && add("citc-gallery", "CITC", "Window gallery", ...citcInset(citc.x,citc.z,citcSetback), citc.yaw, citc.pitch, citc.id, "CITC \xB7 Level 1"), d108?.id === "d108-gallery" && add("d108", "Block D", "BIM Centre gallery", d108.x, d108.z, d108.yaw, d108.pitch, d108.id, "D108 \xB7 BIM Centre"), dkWalk && add("dk-walk", "DK 1\u20138", "Western teaching approach", ...dkWalk.p, dkWalk.yaw, dkWalk.pitch, "ground", "DK 1\u20138 \xB7 Walkway"), dk2?.id === "dk2-front" && add("dk2", "DK 1\u20138", "Representative lecture room", dk2.x, dk2.z, dk2.yaw, dk2.pitch, dk2.id, "DK 2 \xB7 Lecture room"), dk6?.id === "dk6-front" && add("dk6", "DK 1\u20138", "2023 interpretation", dk6.x, dk6.z, dk6.yaw, dk6.pitch, dk6.id, "DK 6 \xB7 2023"), heritage?.p && add("heritage", "Heritage Kitchen", "Club House \xB7 courtyard approach", ...heritage.p, heritage.yaw, heritage.pitch, "ground"), sports?.id === "ground" && add("sports", "Sports Complex", "Block UA approach", sports.x, sports.z, sports.yaw, sports.pitch), malinja?.id === "taman-bunga-raya" && malinja.p && add("malinja", "Taman Bunga Raya", "Jalan Malinja 2", malinja.p[0], malinja.p[1], malinja.yaw, malinja.pitch);
 // Named arrivals use the existing dry deck and parking approach; never the basin.
 if(pool?.id === "ground") add("swimming-pool","Swimming Pool","Dry deck · main pool",pool.x,pool.z,pool.yaw,pool.pitch,"ground","Swimming Pool · Deck");
 if(poolParking?.id === "ground") add("pool-parking","Swimming Pool","Car park · walk around by Sports Complex",poolParking.x,poolParking.z,poolParking.yaw,poolParking.pitch,"ground","Swimming Pool · Car park");
 // Board the existing local simulation from the support-checked Bay 2 kerb.
 if(gateWayfinding) add("bus-bay-2","Bus Stop 2","TAR UMT shuttle · wait at the boarding kerb",-78.74,74.85,.82,-.12,"ground","Bus Stop 2 · Board shuttle");
 if(hostel?.id === "ground") add("hostel","Hostels","Gate 5 · residence exterior",hostel.x,hostel.z,hostel.yaw,hostel.pitch,"ground","TAR UMT Hostel");
 // Verified in both directions at the current constructed gate approaches.
 if(gateWayfinding)for(const [n,x,z,yaw,pitch] of [[2,-92.60,129.44,2.078,-.09],[4,107.116755,61.2,2.114519,.085],[5,183.949942,-136.972589,-1.46044,.063],[6,75.394956,48.039979,.903312,.073]])
  add('gate-'+n,'Gate '+n,'Mapped exterior approach',x,z,yaw,pitch,'ground','Gate '+n);
 const { x, z, yaw, pitch } = RIMBA_ARRIVAL;
 return add("rimba", "The Rimba", "Garden walk", x, z, yaw, pitch), add("cpus", "Block H", "CPUS courtyard", -166.02, 31.39, -1.461, 0.045), freezeList(nodes);
}
function createGuideTravel({ mover, player, readView, nodes }) {
 if (!mover?.place || !mover.move || !mover.field?.at || !player || typeof readView != "function" || !Array.isArray(nodes))
  throw new TypeError("Named game arrivals require a support-aware mover and a valid view");
 const registry = /* @__PURE__ */ new Map(); for (const raw of nodes) {
  if (!raw || typeof raw.key != "string" || !raw.key || registry.has(raw.key) || !["site", "detail", "label", "supportId"].every((k) => typeof raw[k] == "string" && raw[k].length > 0) || ![raw.x, raw.z, raw.yaw, raw.pitch].every(valid) || Math.abs(raw.pitch) > 1.43 || raw.y !== void 0 && !valid(raw.y)) throw new TypeError("Invalid or duplicate game arrival");
  registry.set(raw.key, Object.freeze({ ...raw }));
 }
 let previous = null;
 function resolve(node, checkPad) {
  if (!node) return null; const { x, z, supportId: id, y, yaw, pitch, crouched = !1 } = node;
  if (![x, z, yaw, pitch].every(valid) || Math.abs(pitch) > 1.43 || typeof id != "string" || !id) return null; const bodyHeight = crouched ? LOW : STAND, test = { bodyHeight };
  if (!mover.place(test, { x, z, id, y, bodyHeight }) || test.supportId !== id || !valid(test.y) || y !== void 0 && Math.abs(test.y - y) > TOL) return null; if (checkPad) {
   if (node.key === "arena-roof") { const base = mover.field.at(x, z).find((s) => s.id === "ground"); if (id !== "arena.sky-field" || !base || test.y - base.y < 2.5) return null; }
   for (let k = 0; k < 8; k++) {
    const angle = k * Math.PI / 4, foot = mover.field.at(x + 0.31 * Math.cos(angle), z + 0.31 * Math.sin(angle)).find((s) => s.id === id);
    if (!foot || !valid(foot.y) || Math.abs(foot.y - test.y) > 0.14) return null;
   }
   const probe = { ...test }, dx = -Math.sin(yaw) * 0.8, dz = -Math.cos(yaw) * 0.8;
   if (mover.move(probe, dx, dz), Math.hypot(probe.x - x - dx, probe.z - z - dz) > TOL || Math.abs(probe.y - test.y) > 0.25 || (mover.move(probe, -dx, -dz), Math.hypot(probe.x - x, probe.z - z) > TOL || probe.supportId !== id || Math.abs(probe.y - test.y) > TOL)) return null;
  }
  return { ...test, yaw, pitch, crouched, label: node.label, key: node.key };
 }
 function remember() {
  const { yaw, pitch, crouched = !1 } = readView(), { x, y, z, supportId } = player;
  return valid(y) ? Object.freeze({ key: "return", label: "Previous spot", x, y, z, supportId, yaw, pitch, crouched: !!crouched }) : null;
 }
 function commit(pose) { const { x, y, z, supportId, bodyHeight } = pose; return Object.assign(player, { x, y, z, supportId, bodyHeight }), Object.freeze(pose); }
 return Object.freeze({
  nodes: freezeList([...registry.values()]), ready: (key) => !!resolve(registry.get(key), !0), hasPrevious: () => !!previous,
  jump(key) { const pose = resolve(registry.get(key), !0); if (!pose) return null; const saved = remember(); return !saved || !resolve(saved, !1) ? null : (previous = saved, commit(pose)); },
  back() { const pose = resolve(previous, !1); return pose ? (previous = null, commit(pose)) : null; }
 });
}
export { createGuideTravel, guideArrivals };
