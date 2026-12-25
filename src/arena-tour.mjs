import { gateCenter } from "./gate-alignment.mjs";
import { FLIGHT_ROOF, FLIGHT_LANDING } from "./arena-flight.mjs";
import { finite, clamp, clamp01 } from "./math-util.mjs";
const TOUR_DURATION = 27;
function ease(t, a, b) { const u = clamp01((t - a) / (b - a)); return u * u * u * (10 + u * (-15 + u * 6)); }
const tourChapters = Object.freeze([
 [0, "01 \xB7 Arena L6 Skyfield"], [6, "02 \xB7 Fly over the Arena roof"], [13.2, "03 \xB7 Look back at Gate 1"], [20.1, "04 \xB7 Descend outside the main entrance"]
]);
function tourPose(seconds, roofY, groundY, reducedMotion = !1, {origin=FLIGHT_ROOF,landing=FLIGHT_LANDING}={}) {
 const t = finite(seconds) ? clamp(seconds, 0, TOUR_DURATION) : 0, rY = finite(roofY) ? roofY : 21.3, gY = finite(groundY) ? groundY : 0, go = ease(t, 3.65, 18.2), x = origin.x + (landing.x - origin.x) * go, z = origin.z + (landing.z - origin.z) * go, crest = rY + Math.max(0, 34.1 - rY) * ease(t, 0.5, 5.1) - 3.2 * ease(t, 8.5, 18.2), y = crest + (gY - crest) * ease(t, 18.35, TOUR_DURATION), facade = ease(t, 5.5, 13.9), tx = 12 - 8 * facade, tz = -16 + 52 * facade, ty = rY - 0.72 + (15.5 - (rY - 0.72)) * facade, leadYaw = Math.atan2(x - tx, z - tz), leadPitch = Math.atan2(ty - y - 1.68, Math.hypot(x - tx, z - tz)), aim = ease(t, 15.35, 20.1), dx = x - gateCenter[0], dz = z - gateCenter[1], gateYaw = Math.atan2(dx, dz), gatePitch = Math.atan2(1.4 + 4.8 * clamp01(y / 20) - (y + 1.68), Math.hypot(dx, dz)), yaw = leadYaw + (gateYaw - leadYaw) * aim, pitch = leadPitch + (gatePitch - leadPitch) * aim;
 return { x, y, z, yaw, pitch, roll: reducedMotion ? 0 : 0.0105 * Math.sin(Math.PI * ease(t, 11.9, 21.4)), chapter: Math.max(0, tourChapters.findLastIndex(([s]) => s <= t)) };
}
export { TOUR_DURATION, tourChapters, tourPose };
