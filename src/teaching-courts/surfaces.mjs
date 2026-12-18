function sequence(seed) { return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296; }
function makeSurfaces(T, lite) {
 const doc = typeof document > "u" ? null : document, palette = /* @__PURE__ */ new Map(), swatches = /* @__PURE__ */ new Map(), signs = /* @__PURE__ */ new Map(), random = sequence(790601), tex = (name, w, h, reps, draw) => {
  if (!doc) return null; const c = doc.createElement("canvas"); c.width = w, c.height = h; const g = c.getContext("2d", { willReadFrequently: !0 }); if (!g) return null; draw(g, w, h); const t = new T.CanvasTexture(c);
  return t.name = "Teaching / " + name, t.colorSpace = T.SRGBColorSpace, t.anisotropy = lite ? 2 : 4, reps && (t.wrapS = t.wrapT = T.RepeatWrapping), t;
 }, mottling = (g, w, h, amount) => {
  const a = g.getImageData(0, 0, w, h), d = a.data; for (let i = 0; i < d.length; i += 4) { const shift = (random() + random() - 0.9) * amount; d[i] += shift, d[i + 1] += shift, d[i + 2] += shift; }
  g.putImageData(a, 0, 0);
 }, maps = {
  brick: () => tex("Setapak clay courses", 512, 256, !0, (g, w, h) => {
   g.fillStyle = "#ad9080", g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) {
    const dy = i * 16; for (let j = 0; j < 8; j++) {
     const dx = j * 64 + (i % 2 ? 32 : 0), red = 161 + random() * 51, green = 67 + random() * 40, base = "rgb(" + red + "," + green + "," + (green * 0.64 + random() * 13) + ")";
     for (const x of dx + 64 > w ? [dx, dx - w] : [dx])
      g.fillStyle = "#734537", g.fillRect(x, dy, 62, 15), g.fillStyle = base, g.fillRect(x + 0.6, dy + 1, 60.9, 13.6), g.fillStyle = "rgba(255,212,162,.25)", g.fillRect(x + 0.5, dy + 1, 60, 1), g.fillStyle = "rgba(45,20,16,.13)", g.fillRect(x + 60, dy + 2, 1, 12);
    }
   }
   mottling(g, w, h, 34);
  }),
  tile: () => tex("Glazed campus floor", 256, 256, !0, (g, w, h) => {
   g.fillStyle = "#8e8b80", g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
    const v = 234 + random() * 18;
    g.fillStyle = "rgb(" + v + "," + (v - 2) + "," + (v - 6) + ")", g.fillRect(x + 0.8, y + 0.8, 62.7, 62.7), g.fillStyle = "rgba(255,255,255,.63)", g.fillRect(x + 1, y + 1, 62, 1);
   }
   mottling(g, w, h, 7);
  }),
  wood: () => tex("Strip timber", 512, 256, !0, (g, w, h) => {
   g.fillStyle = "#583a2b", g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) {
    const seam = Math.floor(random() * 205); for (let j = 0; j < 2; j++) {
     const x = seam + j * 256, v = 134 + random() * 62, plank = "rgb(" + v + "," + v * 0.68 + "," + v * 0.44 + ")"; for (const u of [x, x - w]) {
      g.fillStyle = plank, g.fillRect(u, y, 255, 15.3); for (let k = 0; k < 9; k++)
       g.fillStyle = k % 2 ? "rgba(255,224,172,.17)" : "rgba(67,26,13,.19)", g.fillRect(u + random() * 50, y + random() * 16, random() * 184 + 15, 0.74);
     }
    }
   }
   mottling(g, w, h, 14);
  }),
  cloth: () => tex("Velour and broadloom", 256, 256, !0, (g, w, h) => {
   const r = sequence(93702); g.fillStyle = "#f8f5ee", g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) {
    g.fillStyle = y % 6 ? "rgba(111,96,88,.09)" : "rgba(119,109,99,.15)", g.fillRect(0, y, w, 0.86); for (let x = 0; x < w; x += 3)
     g.fillStyle = r() > 0.42 ? "rgba(255,254,252,.16)" : "rgba(118,104,101,.13)", g.fillRect(x + y % 4 * 0.5, y, 0.92, 1.71);
   }
   for (let i = 0; i < 46; i++) {
    const x = w * r(), y = h * r(), d = 35 * r() + 11; for (const u of [0, x < d ? w : -w]) for (const v of [0, y < d ? h : -h]) {
     if (x + u < -d || x + u > w + d || y + v < -d || y + v > h + d) continue; const f = g.createRadialGradient(x + u, y + v, 0, x + u, y + v, d);
     f.addColorStop(0, "rgba(84,81,71,.061)"), f.addColorStop(1, "rgba(211,210,182,0)"), g.fillStyle = f, g.fillRect(x + u - d, y + v - d, d * 2, d * 2);
    }
   }
   mottling(g, w, h, 27);
  }),
  cement: () => tex("Trowel-worn C002 concrete", 256, 256, !0, (g, w, h) => {
   const r = sequence(11282); g.fillStyle = "#deded9", g.fillRect(0, 0, w, h); for (let i = 0; i < 530; i++) {
    const radius = 1 + r() * 28, x = r() * w, y = r() * h, color2 = i % 3 ? "rgba(60,63,59,.095)" : "rgba(243,240,220,.27)";
    for (const dx of [0, x < radius ? w : -w]) for (const dy of [0, y < radius ? h : -h]) {
     const a = x + dx, b = y + dy; if (a < -radius || a > w + radius || b < -radius || b > h + radius) continue; const soft = g.createRadialGradient(a, b, 0, a, b, radius);
     soft.addColorStop(0, color2), soft.addColorStop(1, "rgba(151,153,140,0)"), g.fillStyle = soft, g.fillRect(a - radius, b - radius, radius * 2, radius * 2);
    }
   }
   for (let i = 0; i < 175; i++) {
    g.strokeStyle = i % 3 ? "rgba(215,215,209,.86)" : "rgba(113,110,96,.29)"; const x = r() * w, y = r() * h;
    g.lineWidth = 0.25 + r() * 0.85, g.beginPath(), g.moveTo(x, y), g.lineTo(x + 3 + r() * 23, y - 1 - r() * 5), g.stroke();
   }
   mottling(g, w, h, 34);
  }),
  stone: () => tex("Aggregate and limewash", 256, 256, !0, (g, w, h) => {
   g.fillStyle = "#f0eee9", g.fillRect(0, 0, w, h); for (let i = 0; i < 1900; i++)
    g.fillStyle = i % 5 ? "rgba(148,138,118,.14)" : "rgba(83,70,63,.3)", g.fillRect(random() * w, random() * h, 1.3 * random() + 0.35, 1.2 * random() + 0.55);
   mottling(g, w, h, 19);
  }),
  shadow: () => tex("Contact softness", 128, 128, !1, (g, w, h) => {
   const m = g.createRadialGradient(64, 64, 0, 64, 64, 64);
   m.addColorStop(0, "rgba(11,10,6,.72)"), m.addColorStop(0.44, "rgba(15,13,8,.52)"), m.addColorStop(0.73, "rgba(17,15,8,.20)"), m.addColorStop(1, "rgba(19,16,7,0)"), g.fillStyle = m, g.fillRect(0, 0, w, h);
  }), signs: () => tex("Wayfinding & marks", lite ? 1024 : 2048, lite ? 1024 : 2048, !1, () => { })
 }, dimensions = { cloth: [0.834, 0.864], cement: [3.91, 3.62], brick: [1.93, 1.31], tile: [1.92, 1.92], wood: [3.2, 1.76], stone: [1.48, 1.48] }, color = (s) => (palette.has(s) || palette.set(s, new T.Color(s).toArray()), palette.get(s));
 function material(kind) {
  if (swatches.has(kind)) return swatches.get(kind); const params = { name: "Teaching / " + kind, vertexColors: !0 }; if (maps[kind] && (params.map = maps[kind]()), !doc) {
   const base = { brick: "#b56a50", wood: "#a7754e", tile: "#f2f0eb", cloth: "#e0dad4", cement: "#cecdcb", stone: "#eae8e1" }; base[kind] && (params.color = base[kind]);
  }
  kind === "shadow" && Object.assign(params, { transparent: !0, depthWrite: !1, opacity: 0.52 }), kind === "signs" && Object.assign(params, { alphaTest: 0.33 }), kind === "glass" && Object.assign(params, { opacity: 0.22, transparent: !0, depthWrite: !1, side: T.DoubleSide }), kind === "leaf" && (params.side = T.DoubleSide);
  const m = kind === "glow" || kind === "shadow" ? new T.MeshBasicMaterial(params) : new T.MeshStandardMaterial({ ...params, roughness: { glass: 0.15, metal: 0.43, wood: 0.53, cloth: 0.96, tile: 0.47, brick: 0.91 }[kind] ?? 0.84, metalness: kind === "metal" ? 0.26 : 9e-3 });
  return !lite && params.map && (kind === "brick" || kind === "stone" || kind === "wood" || kind === "cement" || kind === "cloth") && (m.bumpMap = params.map, m.bumpScale = kind === "brick" ? 0.018 : kind === "wood" ? 4e-3 : kind === "cloth" ? 19e-4 : 7e-3), swatches.set(kind, m), m;
 }
 return { material, color, dimensions, atlas: (line, ink, base, art) => {
  const key = [line, ink, base, art].join("|"); if (signs.has(key)) return signs.get(key); const i = signs.size; if (i >= 64) throw Error("Teaching atlas overflow");
  const row = Math.floor(i / 4), col = i % 4, x = col * 512, y = row * 128, r = [(x + 3) / 2048, 1 - (y + 125) / 2048, (x + 509) / 2048, 1 - (y + 3) / 2048]; signs.set(key, r);
  const texture = material("signs").map; if (texture) {
   const g = texture.image.getContext("2d"), k = texture.image.width / 2048;
   if (g.save(), g.scale(k, k), g.translate(x, y), g.beginPath(), g.rect(0, 0, 512, 128), g.clip(), base && (g.fillStyle = base, g.fillRect(0, 0, 512, 128)), g.textAlign = "center", g.textBaseline = "middle", g.fillStyle = ink, typeof art == "function") art(g);
   else {
    const d = art === "heading" ? 97 : art === "thin" ? 86 : 88; g.font = (art === "thin" ? "500 " : "700 ") + d + "px Arial, sans-serif"; const natural = Math.max(1, g.measureText(line).width);
    g.translate(256, 67), g.scale((art === "loose" ? 455 : 479) / natural, 1), g.fillText(line, 0, 0);
   }
   g.restore(), texture.needsUpdate = !0;
  }
  return r;
 }, swatches, signs };
}
export { makeSurfaces, sequence };
