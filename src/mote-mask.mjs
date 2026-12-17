const MOTE_RES = 16;
function motePixels() {
 const data = new Uint8Array(1024); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
  const dx = (x + 0.5) * 2 / 16 - 1, dy = (y + 0.5) * 2 / 16 - 1, r = Math.min(1, Math.max(0, (dx * dx + dy * dy - 0.018) / 0.73)), a = 1 - r * r * (3 - 2 * r), i = (y * 16 + x) * 4;
  data[i] = data[i + 1] = data[i + 2] = 255, data[i + 3] = Math.round(a * a * 255);
 }
 return data;
}
function moteMap(T) { const map = new T.DataTexture(motePixels(), 16, 16, T.RGBAFormat); return map.magFilter = map.minFilter = T.LinearFilter, map.generateMipmaps = !1, map.needsUpdate = !0, map; }
export { MOTE_RES, moteMap, motePixels };
