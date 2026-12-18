import { citcInset } from '../citc-setback.mjs';
import { arrivalFinishes } from "./arrival-materials.mjs";
import { arrivalKit } from "./arrival-kit.mjs";
import { buildKKB } from "./arrival-kkb.mjs";
import { buildTTSS } from "./arrival-ttss.mjs";
import { buildCITC } from "./arrival-citc.mjs";
const ARRIVAL_ZONES = [
 { id: "arrival-block-a", displayName: "Block A \xB7 Tan Sri Khaw Kai Boh", status: "photo-exterior", bounds: [-134.1, 39.9, -100.6, 56.99] },
 { id: "arrival-ttss", displayName: "Bangunan Tun Tan Siew Sin", status: "photo-exterior", bounds: [-163.1, 63.8, -136.5, 91.08] },
 { id: "arrival-citc", displayName: "Cyber Centre \xB7 Fort Margheritta Cafe (FM Cafe)", status: "photo-exterior", bounds: [-145.1, 106.5, -87.3, 139.78] }
], ARRIVAL_ANCHORS = [
 { point: [380, 756], angle: 0, w: 32, d: 12 }, { point: [282, 849], angle: 0.955, w: 22, d: 19 }, { point: [362, 986], angle: Math.PI * 0.5, w: 44, d: 34 }
], fallbackMap = (u, v) => [(u - 725) * 0.34, (v - 625) * 0.34];
function installArrivalBlocks(T, a, { map = fallbackMap, lite = a.lite ?? !1 } = {}) {
 const finishes = arrivalFinishes(T, lite), apron = new T.MeshStandardMaterial({ name: "Arrival \xB7 existing verge", color: 8619370, map: finishes.wall.map, roughness: 0.94 }), citcFinishes = { ...finishes, skylight: finishes.skylight.clone() };
 Object.assign(citcFinishes.skylight, { name: "CITC \xB7 transmissive laminated panes", side: T.FrontSide, opacity: 0.37 }); const built = [buildKKB, buildTTSS, buildCITC].map((build, i) => {
  const { point, angle, w, d } = ARRIVAL_ANCHORS[i], oldAnchor=map(...point), anchor=i===2?citcInset(...oldAnchor,a.citcSetback===true):oldAnchor, base = new T.Mesh(new T.PlaneGeometry(), apron);
  base.position.set(anchor[0], 0.029, anchor[1]), base.scale.set(w + 2.4, d + 2.4, 1), base.rotation.x = -Math.PI / 2, base.name = "Arrival \xB7 " + ARRIVAL_ZONES[i].id + " / site plate", base.receiveShadow = !0, a.scene.add(base);
  const k = arrivalKit(T, { ...a, lite }, i === 2 ? citcFinishes : finishes, ARRIVAL_ZONES[i].id, anchor, angle, 1911167182 + i * 4096), site2 = build(k);
  return site2.stats.draws++, site2.stats.triangles += 2, site2.stats.levels.shell += 2, site2;
 }), site = built[2], zones=ARRIVAL_ZONES.map((zone,i)=>{
  if(i!==2||!a.citcSetback)return zone;
  return {...zone,bounds:[...citcInset(...zone.bounds.slice(0,2)),...citcInset(...zone.bounds.slice(2))]};
 }); return { zones: site.citc ? [...zones, {
  id: "citc-study", displayName: "Cyber Centre \xB7 Atrium & computer labs", status: "photo-interior", referencePeriod: "archived academic tour (2021); illustrative circulation",
  bounds: [...site.world(14.92, -19.94), ...site.world(-14.25, 18.19)]
 }] : zones, built };
}
export { ARRIVAL_ANCHORS, ARRIVAL_ZONES, installArrivalBlocks };
