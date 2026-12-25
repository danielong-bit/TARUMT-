import { gatePoint, gateCenter } from "./gate-alignment.mjs";
import { finite, clamp } from "./math-util.mjs";
const FLIGHT_ROOF = Object.freeze({ x: -17.45, z: 5.2, id: "arena.sky-field" }), [lx, lz] = gatePoint(gateCenter[0] - 4.46, gateCenter[1] + 14), FLIGHT_LANDING = Object.freeze({ x: lx, z: lz, radius: 1.56, id: "ground" }), FLIGHT_HEADING = Math.atan2(FLIGHT_ROOF.x - lx, FLIGHT_ROOF.z - lz), ROOF_RADIUS = 1.65, CRUISE = 30.6, TOP = 37.2, dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), near = (x, z, q, r) => (x - q.x) ** 2 + (z - q.z) ** 2 <= r * r;
function flightInfo(p, flight, yaw, locked = !1) {
 if(flight.mode==='manual'){
  if(flight.touch)return 'Joystick · Drag to look · Rise / Lower';
  const atGate=dist(p,flight.landing??FLIGHT_LANDING)<FLIGHT_LANDING.radius;
  return atGate?'Hold Q to land at Gate 1':'WASD Fly · E/Space Rise · Q Lower · Shift Boost · B Map';
 }
 const meters = dist(p, FLIGHT_LANDING), heading = Math.atan2(-(lx - p.x), -(lz - p.z)) - yaw, turn = Math.atan2(Math.sin(heading), Math.cos(heading));
  return flight.phase === "landed" ? "Landed \xB7 WASD Continue walking \xB7 G Map \xB7 T Switch era" : `${p.y < CRUISE - 0.05 && !near(p.x, p.z, FLIGHT_LANDING, FLIGHT_LANDING.radius) ? "Press Space to rise above the roof before flying forward" : near(p.x, p.z, FLIGHT_LANDING, FLIGHT_LANDING.radius) ? "Release the movement keys, then hold Q to descend slowly" : meters < 6 ? `Slowing down \xB7 Landing point in ${meters.toFixed(1)} m ${Math.abs(turn) < 0.24 ? "\u2191" : turn < 0 ? "\u2192" : "\u2190"}` : `Landing point ${meters.toFixed(0)} m ${Math.abs(turn) < 0.24 ? "\u2191" : turn < 0 ? "\u2192" : "\u2190"} \xB7 Aim outside Gate 1`}  |  WASD Fly \xB7 Space/E Ascend \xB7 Q Descend \xB7 ${locked ? "Mouse look" : "Drag to look"}`;
}
const newFlight = (roofY) => ({ phase: "air", roofY, vx: 0, vy: 0, vz: 0, buffer: 0 });
function stopFlightVelocity(f) { f && (f.vx = 0, f.vy = 0, f.vz = 0, f.buffer = 0); }
function flyStep(p, f, { forward = 0, strafe = 0, up = 0, yaw = 0, dt, open, land }) {
 if (!p || !f || f.phase !== "air" || !finite(dt) || dt <= 0 || ![p.x, p.y, p.z].every(finite)) return;
 const fwd = finite(forward) ? forward : 0, str = finite(strafe) ? strafe : 0, vert = finite(up) ? up : 0, hdg = finite(yaw) ? yaw : 0;
 finite(f.vx) || (f.vx = 0), finite(f.vy) || (f.vy = 0), finite(f.vz) || (f.vz = 0), finite(f.buffer) || (f.buffer = 0), dt = Math.min(dt, 0.055);
 const meters = dist(p, FLIGHT_LANDING), speed = (2.25 + (10.8 - 2.25) * clamp((meters - 2) / 7, 0, 1)) / Math.max(1, Math.hypot(fwd, str)), wantedX = (-Math.sin(hdg) * fwd + Math.cos(hdg) * str) * speed, wantedZ = (-Math.cos(hdg) * fwd - Math.sin(hdg) * str) * speed, atLanding = near(p.x, p.z, FLIGHT_LANDING, FLIGHT_LANDING.radius), atRoof = near(p.x, p.z, FLIGHT_ROOF, ROOF_RADIUS), low = p.y < CRUISE, ease = 1 - Math.exp(-dt * 4.8), verticalEase = 1 - Math.exp(-dt * 5.8), ground = atLanding ? land(p.x, p.z, !1) : null;
 vert > 0 || meters > 3.5 ? f.buffer = 0 : vert < 0 && meters > FLIGHT_LANDING.radius ? f.buffer = 0.16 : f.buffer = Math.max(0, f.buffer - dt);
 const down = vert < 0 || finite(ground) && f.buffer > 0, floor = finite(ground) ? ground : atRoof ? f.roofY : CRUISE, limit = vert > 0 ? 6.2 : down ? -(finite(ground) ? clamp((p.y - ground) * 0.95, 0.28, 5.4) : 5.4) : 0;
 f.vy += (limit - f.vy) * verticalEase, f.vx += ((low || down && atLanding ? 0 : wantedX) - f.vx) * ease, f.vz += ((low || down && atLanding ? 0 : wantedZ) - f.vz) * ease, low && (f.vx = f.vz = 0);
 const n = Math.max(1, Math.ceil(Math.hypot(f.vx, f.vy, f.vz) * dt / 0.115)); for (let i = 0; i < n; i++) {
  const y = clamp(p.y + dt * f.vy / n, floor, TOP), x = clamp(p.x + dt * f.vx / n, -20.1, -11.9), z = clamp(p.z + dt * f.vz / n, 3.1, 70.4), inColumn = atLanding && near(x, z, FLIGHT_LANDING, FLIGHT_LANDING.radius) || atRoof && near(x, z, FLIGHT_ROOF, ROOF_RADIUS);
  (y >= CRUISE || inColumn) && open(x, y, z) ? (p.x = x, p.y = y, p.z = z) : open(p.x, y, p.z) ? (p.y = y, f.vx = f.vz = 0) : stopFlightVelocity(f);
 }
 const liveGround = near(p.x, p.z, FLIGHT_LANDING, FLIGHT_LANDING.radius) ? land(p.x, p.z, !1) : null;
 down && finite(liveGround) && p.y - liveGround <= 0.045 && land(p.x, p.z, !0) !== null && (stopFlightVelocity(f), f.phase = "landed");
}
export { FLIGHT_HEADING, FLIGHT_LANDING, FLIGHT_ROOF, flightInfo, flyStep, newFlight, stopFlightVelocity };
