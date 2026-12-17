import { malinjaKit } from "./malinja-kit.mjs";
import { addTerraces, HOME_START, HOME_PITCH, HOME_COUNT } from "./malinja-homes.mjs";
import { addMalinjaStreet } from "./malinja-street.mjs";
import { MALINJA_LANDING, malinjaPoint } from "./malinja-profile.mjs";
function installMalinja(T, a, { baseY = 0, grade = null } = {}) {
 if (!Number.isFinite(baseY) || !a?.scene?.add || !T?.BufferGeometry) throw Error("Invalid Gate 2 scene or height"); const k = malinjaKit(T, a, baseY);
 k.apron = (r, s) => grade ? grade(...malinjaPoint(r, s)) - baseY : 0;
 const homes = addTerraces(k), parked = addMalinjaStreet(k), end = HOME_START + HOME_PITCH * HOME_COUNT, corners = [-21.47, 21.47].flatMap((r) => [8.1, end].map((s) => malinjaPoint(r, s))), xs = corners.map((q) => q[0]), zs = corners.map((q) => q[1]), stats = { ...k.finish(), homes, parked }, zone = {
  id: MALINJA_LANDING.id, displayName: MALINJA_LANDING.name, status: "photo-exterior",
  bounds: [Math.max(-97, Math.min(...xs)), Math.max(144, Math.min(...zs)), Math.min(-34, Math.max(...xs)), Math.min(196, Math.max(...zs))]
 }; return { groups: k.groups, zones: [zone], stats };
}
export { installMalinja };
