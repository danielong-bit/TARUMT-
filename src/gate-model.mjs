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
/**
 * Converts dark neutral subtitle ink (e.g. "TUNKU ABDUL RAHMAN UNIVERSITY OF
 * MANAGEMENT AND TECHNOLOGY") on the right side of the TAR UMT mark into bright
 * backlit white LED pixels so they stay crisp and luminous on the dark Gate 1
 * lightbox, while leaving the colourful crest and red/blue TAR UMT letters intact.
 */
function brightenGateSignPixels(data, width, height) {
 const crestCutoff = Math.floor(width * 0.27);
 for (let y = 0; y < height; y++) {
  for (let x = crestCutoff; x < width; x++) {
   const idx = (y * width + x) * 4;
   const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
   if (a < 32) continue;
   const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
   const chroma = maxC - minC;
   // Dark low-saturation ink (subtitle letters & divider bars) -> bright backlit white LED
   if (maxC < 105 && chroma < 38) {
    data[idx] = 248;
    data[idx + 1] = 252;
    data[idx + 2] = 255;
   }
  }
 }
 return data;
}

function makeCanopySignWash(T) {
 if (typeof document > "u") return null;
 const c = document.createElement("canvas");
 c.width = 512; c.height = 256;
 const ctx = c.getContext("2d");
 ctx.clearRect(0, 0, 512, 256);
 // Rich crest white + crimson red TAR + electric blue UMT reflection on the dark glossy canopy soffit
 const spots = [
  [124, 134, 96, "rgba(220,236,255,0.62)", "rgba(180,210,255,0)"],
  [252, 132, 118, "rgba(255,34,48,0.86)", "rgba(255,20,38,0)"],
  [382, 132, 116, "rgba(20,162,255,0.88)", "rgba(10,120,255,0)"]
 ];
 for (const [x, y, r, c0, c1] of spots) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, c0);
  g.addColorStop(1, c1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
 }
 const tex = new T.CanvasTexture(c);
 tex.colorSpace = T.SRGBColorSpace;
 return tex;
}

function makeSignHaloTexture(T) {
 if (typeof document > "u") return null;
 const c = document.createElement("canvas");
 c.width = 256; c.height = 128;
 const ctx = c.getContext("2d");
 const g = ctx.createRadialGradient(128, 64, 16, 128, 64, 124);
 g.addColorStop(0, "rgba(205,228,255,0.45)");
 g.addColorStop(0.55, "rgba(160,205,255,0.16)");
 g.addColorStop(1, "rgba(130,185,255,0)");
 ctx.fillStyle = g;
 ctx.fillRect(0, 0, 256, 128);
 const tex = new T.CanvasTexture(c);
 tex.colorSpace = T.SRGBColorSpace;
 return tex;
}

// Blender batches by finish. Remove only the low triangles of the cones,
// their feet and reflective bands, and the two folding gates.
function clearEntry(n) {
 if(!/Graphite|Ivory|Traffic_cone/.test(n.name))return;
 const g=n.geometry.clone(),p=g.attributes.position,keep=[];
 const removable=i=>{
  const x=Math.abs(p.getX(i)+n.position.x),y=p.getY(i)+n.position.y,z=p.getZ(i)+n.position.z;
  return (y<.8&&x>2.6&&x<6.7&&z>2.3&&z<3.6)||
   (y<1.4&&x>7.25&&x<11.85&&z>1.65&&z<1.8);
 };
 for(let i=0;i<(g.index?.count??p.count);i+=3){
  const tri=[i,i+1,i+2].map(j=>g.index?g.index.getX(j):j);
  if(!tri.every(removable))keep.push(...tri);
 }
 g.setIndex(keep);
 n.geometry=g;
}
function gatePlacement(gate, gx, gz, lite = !1, mark = null) {
 const root = gate.clone(!0); if (root.position.set(gx, 0, gz), root.traverse((n) => {
  if (!n.isMesh) return; clearEntry(n); n.material = n.material.clone(); const m = n.material; n.name === "Gate1__Cast_concrete" && n.geometry.index && n.geometry.attributes.normal && stripeIsland(n);
  const glass = /teal laminated/i.test(m.name);
  glass && (m.transmission = 0, m.roughness = Math.max(0.42, m.roughness), m.transparent = !0, m.opacity = lite ? 0.62 : 0.55, m.depthWrite = !1, m.userData.phaseOpacity = m.opacity, m.userData.phaseKeepTransparent = !0, n.renderOrder = 3), n.castShadow = !glass, n.receiveShadow = !0;
 }), mark && typeof document < "u") {
  // Prepare backlit-ready mark canvas with luminous white subtitle text
  const src = document.createElement("canvas");
  src.width = mark.width; src.height = mark.height;
  const sctx = src.getContext("2d", { willReadFrequently: true });
  sctx.drawImage(mark, 0, 0);
  const img = sctx.getImageData(0, 0, src.width, src.height);
  brightenGateSignPixels(img.data, src.width, src.height);
  sctx.putImageData(img, 0, 0);

  const c = document.createElement("canvas"); c.width = 1024, c.height = 256; const ctx = c.getContext("2d");
  ctx.fillStyle = "#191f2a", ctx.fillRect(0, 0, c.width, c.height);
  const sc = Math.min(960 / src.width, 236 / src.height);
  const dx = (1024 - src.width * sc) * 0.5, dy = (256 - src.height * sc) * 0.5;
  ctx.drawImage(src, dx, dy, src.width * sc, src.height * sc);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace, tex.anisotropy = lite ? 2 : 8;

  const ink = makeNightMask(T, 1024, 256, (ctx2) => {
   // Subtle backlit diffusion behind lettering + crisp foreground pass preserving rich red/blue saturation
   ctx2.save();
   ctx2.filter = "blur(4px)";
   ctx2.globalAlpha = 0.45;
   ctx2.drawImage(src, dx, dy, src.width * sc, src.height * sc);
   ctx2.restore();
   ctx2.drawImage(src, dx, dy, src.width * sc, src.height * sc);
  });

  const plane = new T.Mesh(new T.PlaneGeometry(3.5, 0.827), new T.MeshStandardMaterial({ map: tex, color: "#ffffff", roughness: 0.62, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  ink && nightSign(plane.material, 3.05, { mask: ink });
  plane.name = "Gate 1 lettering and crest print", plane.position.set(0, 5.36, 1.727), plane.receiveShadow = !0, root.add(plane);

  // Delicate outer LED aura behind the lightbox edge (never washes out the red/blue lettering)
  const haloTex = makeSignHaloTexture(T);
  if (haloTex) {
   const haloMat = new T.MeshBasicMaterial({ map: haloTex, transparent: !0, opacity: 0, depthWrite: !1, blending: T.AdditiveBlending });
   nightSign(haloMat, 0, { opacityBase: 0, opacityMax: 0.22 });
   const halo = new T.Mesh(new T.PlaneGeometry(4.2, 1.32), haloMat);
   halo.name = "Gate 1 / sign LED halo";
   halo.position.set(0, 5.36, 1.705);
   halo.renderOrder = 4;
   root.add(halo);
  }

  // Signature real-life red/blue/white reflection wash cast onto the glossy canopy soffit directly above TAR UMT
  const washTex = makeCanopySignWash(T);
  if (washTex) {
   const washMat = new T.MeshBasicMaterial({ map: washTex, transparent: !0, opacity: 0, depthWrite: !1, blending: T.AdditiveBlending, side: T.DoubleSide });
   nightSign(washMat, 0, { opacityBase: 0, opacityMax: 0.68 });
   const wash = new T.Mesh(new T.PlaneGeometry(3.9, 1.48), washMat);
   wash.name = "Gate 1 / canopy sign reflection";
   wash.position.set(0, 5.835, 2.12);
   wash.rotation.x = Math.PI * 0.5;
   wash.renderOrder = 4;
   root.add(wash);
  }

  // Crisp cool-white fluorescent lower guardhouse interior light (transparent glass, dark upper booth)
  const boothCeilMat = new T.MeshStandardMaterial({ color: "#dcf6ff", emissive: "#9ceeff", emissiveIntensity: 0, roughness: 0.35 });
  nightSign(boothCeilMat, 1.55, { colour: "#9ceeff" });
  const boothCeil = new T.Mesh(new T.CylinderGeometry(1.18, 1.18, 0.06, 20), boothCeilMat);
  boothCeil.name = "Gate 1 / guardhouse ceiling diffuser";
  boothCeil.position.set(0, 2.86, 0.12);
  root.add(boothCeil);

  const boothGlowMat = new T.MeshBasicMaterial({ color: "#68d8ff", transparent: !0, opacity: 0, depthWrite: !1, blending: T.AdditiveBlending, side: T.DoubleSide });
  nightSign(boothGlowMat, 0, { opacityBase: 0, opacityMax: 0.045 });
  const boothGlow = new T.Mesh(new T.CylinderGeometry(1.36, 1.36, 2.16, 20, 1, !0), boothGlowMat);
  boothGlow.name = "Gate 1 / guardhouse interior glow";
  boothGlow.position.set(0, 1.56, 0.12);
  boothGlow.renderOrder = 2;
  root.add(boothGlow);
 }
 return root;
}
export { brightenGateSignPixels, gatePlacement, loadCampusGate, parseGate };
