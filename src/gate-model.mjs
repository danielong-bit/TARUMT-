import { makeNightMask, nightSign } from "./campus-night-signs.mjs";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
async function parseGate(data) { const o = (await new GLTFLoader().parseAsync(data, "")).scene; return o.name = "Gate 1 / Blender model", o; }
async function loadCampusGate(inlineAsset) {
 if (!inlineAsset.startsWith("data:")) throw Error("Gate model must be embedded in the offline build"); return parseGate(await (await fetch(inlineAsset)).arrayBuffer());
}
function stripeIsland(n) {
 const geo = n.geometry.toNonIndexed(), p = geo.attributes.position, normal = geo.attributes.normal, base = n.material.color.clone(), light = new T.Color("#d6d3c7"), dark = new T.Color("#343938"), rgb = new Float32Array(p.count * 3);
 for (let i = 0; i < p.count; i += 3) {
  let c = base; if (Math.abs(normal.getY(i)) < 0.08) {
   const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), angle = (Math.atan2(z / 3.18, x / 2.71) + 2 * Math.PI) % (2 * Math.PI);
   c = Math.floor(angle * 12 / Math.PI) % 2 ? dark : light;
  }
  for (let j = i; j < i + 3; j++) c.toArray(rgb, j * 3);
 }
 geo.setAttribute("color", new T.BufferAttribute(rgb, 3)), n.geometry = geo, n.material.color.setHex(16777215), n.material.vertexColors = !0;
}
function gatePlacement(gate, gx, gz, lite = !1, mark = null) {
 const root = gate.clone(!0); if (root.position.set(gx, 0, gz), root.traverse((n) => {
  if (!n.isMesh) return; n.material = n.material.clone(); const m = n.material; n.name === "Gate1__Cast_concrete" && n.geometry.index && n.geometry.attributes.normal && stripeIsland(n);
  const glass = /teal laminated/i.test(m.name);
  glass && (m.transmission = 0, m.roughness = Math.max(0.42, m.roughness), m.transparent = !0, m.opacity = lite ? 0.62 : 0.55, m.depthWrite = !1, m.userData.phaseOpacity = m.opacity, m.userData.phaseKeepTransparent = !0, n.renderOrder = 3), n.castShadow = !glass, n.receiveShadow = !0;
 }), mark && typeof document < "u") {
  const c = document.createElement("canvas"); c.width = 1024, c.height = 256; const ctx = c.getContext("2d"); ctx.fillStyle = "#232831", ctx.fillRect(0, 0, c.width, c.height);
  const sc = Math.min(960 / mark.width, 248 / mark.height); ctx.drawImage(mark, (1024 - mark.width * sc) * 0.5, (256 - mark.height * sc) * 0.5, mark.width * sc, mark.height * sc);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace, tex.anisotropy = lite ? 2 : 8;
  const plane = new T.Mesh(new T.PlaneGeometry(3.5, 0.827), new T.MeshStandardMaterial({ map: tex, color: "#ffffff", roughness: 0.74, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })), ink = makeNightMask(T, 1024, 256, (ctx2) => ctx2.drawImage(mark, (1024 - mark.width * sc) * 0.5, (256 - mark.height * sc) * 0.5, mark.width * sc, mark.height * sc));
  ink && nightSign(plane.material, 1.85, { mask: ink }), plane.name = "Gate 1 lettering and crest print", plane.position.set(0, 5.36, 1.727), plane.receiveShadow = !0, root.add(plane);
 }
 return root;
}
export { gatePlacement, loadCampusGate, parseGate };
