const MALINJA_ORIGIN = Object.freeze([-94.85, 140.05]), MALINJA_TURN = 0.736, C = Math.cos(MALINJA_TURN), S = Math.sin(MALINJA_TURN), malinjaPoint = (r, s) => [MALINJA_ORIGIN[0] + C * r + S * s, MALINJA_ORIGIN[1] - S * r + C * s], malinjaLocal = (x, z) => {
 const u = x - MALINJA_ORIGIN[0], v = z - MALINJA_ORIGIN[1]; return [C * u - S * v, S * u + C * v];
}, saturate = (t) => Math.max(0, Math.min(1, t)), ease = (t) => (t = saturate(t), t * t * (3 - 2 * t)), malinjaRise = (s) => 0.72 * ease((s - 5.3) / 27) + 0.38 * ease((s - 32.3) / 42) - 0.17 * ease((s - 74.3) / 34), malinjaProfile = (x, z) => {
 if (!Number.isFinite(x + z) || x < -113 || x > -3 || z < 125 || z > 239) return null; const [r, s] = malinjaLocal(x, z), v = Math.abs(r); if (v >= 20 || s <= 1 || s >= 112) return null;
 const wide = ease((s - 3) / 7), half = 6.4 + 5.8 * wide, feather = 3.1 + 4.7 * wide; if (v >= half + feather) return null;
 const weight = ease((s - 1) / 4) * (1 - ease((v - half) / feather)) * (1 - ease((s - 100) / 12)); return { r, s, rise: malinjaRise(s), weight };
}, malinjaHeight = (x, z, groundY = 0, baseY = 0) => {
 const p = malinjaProfile(x, z); return p ? groundY + (baseY + p.rise - groundY) * p.weight : groundY;
}, MALINJA_LANDING = Object.freeze({
 id: "taman-bunga-raya", name: "Taman Bunga Raya \xB7 Jalan Malinja 2", p: malinjaPoint(0.37, 11.4), yaw: MALINJA_TURN - Math.PI, pitch: 0.024, groundOffset: malinjaRise(11.4)
}), MALINJA_WALKS = Object.freeze([
 { name: "Gate 2 to Taman Bunga Raya", points: [[-92.6, 120], [-92.6, 134.24], [-92.6, 138.38], malinjaPoint(0, 0), ...[6, 12, 20, 31, 46, 56, 71].map((s) => malinjaPoint(0, s))] },
 { name: "Taman Bunga Raya return via corner", points: [malinjaPoint(-1.7, 69), malinjaPoint(-1.7, 13), malinjaPoint(-0.21, 4), malinjaPoint(0, 1), [-92.6, 138.38], [-92.6, 133]] },
 { name: "Malinja, east pavement", points: [6, 9, 20, 38, 52, 71].map((s) => malinjaPoint(5.65, s)) },
 { name: "Malinja, west pavement", points: [6, 9, 20, 38, 52, 68].map((s) => malinjaPoint(-5.65, s)) }
]);
export { MALINJA_LANDING, MALINJA_ORIGIN, MALINJA_TURN, MALINJA_WALKS, malinjaHeight, malinjaLocal, malinjaPoint, malinjaProfile, malinjaRise };
