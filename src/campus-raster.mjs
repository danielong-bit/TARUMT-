import concrete from "./assets/v5-concrete.webp?inline";
import clay from "./assets/v5-clay.webp?inline";
import road from "./assets/v5-road.webp?inline";
import gateLogo from "./assets/gate-tar-umt.webp?inline";
import terrazzo from "./assets/v5-terrazzo.webp?inline";
async function campusSwatches() {
 const rows = await Promise.all(Object.entries({ concrete, clay, road, terrazzo }).map(async ([name, src]) => {
  try {
   const im = new Image(); im.src = src, await im.decode(); const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d", { willReadFrequently: !0 });
   return g.drawImage(im, 0, 0, 256, 256), [name, g.getImageData(0, 0, 256, 256).data];
  } catch {
   return [name, null];
  }
 })); return Object.fromEntries(rows);
}
async function loadGateMark() { try { const im = new Image(); return im.src = gateLogo, await im.decode(), im; } catch { return null; } }
async function decodeImage(src) { try { const im = new Image(); return im.src = src, await im.decode(), im; } catch { return null; } }
export { campusSwatches, decodeImage, loadGateMark };
