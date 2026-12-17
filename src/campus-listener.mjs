import { RIMBA_TILE } from "./rimba-footing.mjs";
import { westCover, onDkApron } from "./campus-packs/west-apron.mjs";
import { roadFoley } from "./campus-packs/road-foley.mjs";
import { MELATI_PATH } from "./melati.mjs";
const unit = (x) => Math.max(0, Math.min(1, x)), eased = (x) => { const q = unit(x); return q * q * (3 - 2 * q); };
function rimbaWest(x, z) {
 if (x <= -122.285 || x >= -118.435 || z <= 1.531 || z >= 25.519) return 0;
 const r = RIMBA_TILE, offApron = Math.max(r.left - r.lip - x, r.top - r.lip - z, z - r.bottom - r.tread - r.gravel - r.edge);
 return eased(Math.min(x + 122.285, -118.435 - x, z - 1.531, 25.519 - z, offApron) / 0.24);
}
const lanes = MELATI_PATH.slice(0, -1).map(([x, z], i) => {
 const next = MELATI_PATH[i + 1], vx = next[0] - x, vz = next[1] - z, l = Math.hypot(vx, vz); return { x, z, tx: vx / l, tz: vz / l, l, start: i === 0 ? 1.67 : 0 };
});
function campusPositionSound(x, z, yaw, era, trainX, trainZ) {
 let nearest = 1 / 0, edge = 0, alongside = 0, unroofed = 0; for (const q of lanes) {
  const dx = x - q.x, dz = z - q.z, along = dx * q.tx + dz * q.tz, t = unit(along / q.l) * q.l, distance = Math.hypot(dx - q.tx * t, dz - q.tz * t);
  distance < nearest && (nearest = distance, edge = dx * q.tz - dz * q.tx, alongside = Math.abs(along - t), unroofed = Math.max(0, q.start - along));
 }
 const street = roadFoley(x, z), hood = (1 - eased((Math.abs(edge) - 1.09) / 1.04)) * (1 - eased(Math.max(alongside, unroofed) / 1.45)) * +(nearest < 4.7), west = westCover(x, z), rimba = rimbaWest(x, z), roof = Math.max(street.roof, hood, unit(west + rimba)), bayu = (1 - eased((Math.abs(x) - 4.75) / 3.2)) * (1 - eased((Math.abs(z) - 20.1) / 9.4)), nx = trainX - x, nz = trainZ - z, n = Math.hypot(nx, nz), train = (1 - eased((n - 11) / 59)) * (1 - eased((nearest - 11) / 24)) * (1 - unit(era)) ** 2, lateral = unit(0.5 + (nx * Math.cos(yaw) - nz * Math.sin(yaw)) / Math.max(2, n) * 0.47) * 2 - 1;
 let surface = street.surface ?? (z > 45 ? "asphalt" : "tile");
 if (nearest < 18 && alongside < 2.6 && (Math.abs(edge) < 1.59 ? surface = hood > 0.5 ? "roofed-concrete" : "concrete" : street.surface || (surface = edge > 6 && edge < 12.8 ? "road" : "grass")), !street.surface && onDkApron(x, z) && (surface = "concrete"), west > 0.5 && surface === "concrete" && (surface = "roofed-concrete"), rimba > 0 && roof > 0.5) {
  const paving = x >= (z >= 24.76 ? -122.24 : -121.54) && x <= -119.39 && z >= 1.7 && z <= 25.5; (surface === "concrete" || !street.surface && paving) && (surface = "roofed-concrete");
 }
 return bayu > 0.55 && (surface = "bayu-tile"), { roof, bayu, train, lateral, surface };
}
export { campusPositionSound };
