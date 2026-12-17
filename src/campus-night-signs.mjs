import { clamp01 } from "./math-util.mjs";
function makeNightMask(T, w, h, draw) {
 if (typeof document > "u") return null; const c = document.createElement("canvas"); c.width = w, c.height = h; const ctx = c.getContext("2d");
 ctx.fillStyle = "#000", ctx.fillRect(0, 0, w, h), draw(ctx, w, h); const map = new T.CanvasTexture(c); return map.colorSpace = T.SRGBColorSpace, map.anisotropy = 4, map;
}
function nightSign(material, max, { mask = null, colour = "#ffffff", base = 0 } = {}) {
 return material.emissive.set(colour), mask && (material.emissiveMap = mask), material.emissiveIntensity = base, material.userData.campusNightSign = { base, max }, material;
}
function nightSignLevel({ night = 0, dusk = 0, afterglow = !1, era = 0 } = {}) {
 const n = clamp01(night), d = clamp01(dusk), e = clamp01(era); return Math.max(n, 0.58 * d, afterglow ? 0.58 : 0) * (1 - e) ** 2;
}
function registerNightSigns(scene) {
 const materials = /* @__PURE__ */ new Set(); scene.traverse((o) => { for (const m of Array.isArray(o.material) ? o.material : [o.material]) m?.userData?.campusNightSign && materials.add(m); });
 let last = -1; return (level) => {
  const v = clamp01(level); if (v !== last) { last = v; for (const m of materials) { const { base, max } = m.userData.campusNightSign; m.emissiveIntensity = base + (max - base) * v; } }
 };
}
export { makeNightMask, nightSign, nightSignLevel, registerNightSigns };
