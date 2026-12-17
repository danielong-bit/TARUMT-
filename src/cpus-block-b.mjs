const CPUS_B = Object.freeze([[-140, 34.85], [-138.58, 34.85], [-134.6, 31.9], [-120.36, 31.9]].map(Object.freeze)), clamp = (t) => Math.max(0, Math.min(1, t)), soft = (t) => {
 const v = clamp(t); return v * v * (3 - 2 * v);
};
function cpusBGrade(x, z, y, base) {
 if (x <= -139 || x >= -121.55 || z <= 27.9 || z >= 38.85) return y;
 const [[, west], [a], [b, east]] = CPUS_B, centre = west + (east - west) * clamp((x - a) / (b - a)), side = Math.abs(z - centre), width = z < centre ? 4 : 2.74 + 1.2 * soft(Math.abs(x + 133.96) / 3.5);
 if (side >= width) return y;
 const blend = (1 - soft((side - 1.14) / (width - 1.14))) * soft((x + 139) / 1.95) * soft((-121.55 - x) / 1.9), start = base(-139, west), end = base(-122, east), target = 0.6 * (start + (end - start) * clamp((x + 139) / 17)) + 0.4 * base(x, centre);
 return y + blend * (target - y);
}
export { CPUS_B, cpusBGrade };
