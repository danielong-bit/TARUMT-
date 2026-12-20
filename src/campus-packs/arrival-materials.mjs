function tile(T, n, pixel, name) {
 const data = new Uint8Array(n * n * 4); let state = 113164289; const rand = () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296;
 for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
  const k = (j * n + i) * 4, v = pixel(i / n, j / n, rand); data[k] = data[k + 1] = data[k + 2] = Math.max(0, Math.min(255, Math.round(v))), data[k + 3] = 255;
 }
 const t = new T.DataTexture(data, n, n, T.RGBAFormat);
 return t.name = "Arrival \xB7 " + name, t.wrapS = t.wrapT = T.RepeatWrapping, t.magFilter = T.LinearFilter, t.minFilter = T.LinearMipmapLinearFilter, t.generateMipmaps = !0, t.anisotropy = 2, t.needsUpdate = !0, t;
}
function leafSpray(T, lite) {
 const n = lite ? 128 : 256, pixels = new Uint8Array(n * n * 4); let seed = 13005377; const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
 function mark(u, v, l, r, angle, col, leaf) {
  const x = u * n, y = v * n, len = l * n, rad = Math.max(0.61, r * n), sin = Math.sin(angle), cos = Math.cos(angle), dx = Math.abs(len * cos) + Math.abs(rad * sin) + 1, dy = Math.abs(len * sin) + Math.abs(rad * cos) + 1;
  for (let j = Math.max(0, Math.floor(y - dy)); j < Math.min(n, y + dy); j++)
   for (let i = Math.max(0, Math.floor(x - dx)); i < Math.min(n, x + dx); i++) {
    const a = ((i - x) * cos + (j - y) * sin) / len, b = (-(i - x) * sin + (j - y) * cos) / rad; if (Math.abs(a) >= 1 || Math.abs(b) > (leaf ? 1 - a * a : 0.94)) continue;
    const idx = 4 * (j * n + i), light = leaf ? b > 0 ? 0.97 : 0.77 : 0.68, shade = col * light * (0.95 + 0.08 * a);
    pixels[idx] = Math.min(255, shade * (leaf ? 0.99 : 1.04)), pixels[idx + 1] = Math.min(255, shade * (leaf ? 1.035 : 0.87)), pixels[idx + 2] = Math.min(255, shade * (leaf ? 0.9 : 0.71)), pixels[idx + 3] = 255;
   }
 }
 function twig(x, y, a, length, level) {
  const dx = Math.cos(a) * length, dy = Math.sin(a) * length; if (mark(x + dx * 0.5, y + dy * 0.5, length * 0.55, 25e-4 + 11e-4 * level, a, 123, !1), level > 0)
   for (let j = 0; j < 4; j++) { const t = 0.29 + j * 0.213; twig(x + dx * t, y + dy * t, a + (0.525 + rand() * 0.45) * (j % 2 ? 1 : -1), length * (0.48 + rand() * 0.36), level - 1); }
  if (!(level >= 2))
   for (let i = 0; i < 10; i++) {
    const t = i * 0.099, angle = a + (0.24 + rand() * 1.2) * (i % 2 ? 1 : -1), len = 0.024 + rand() * 0.028, u = x + dx * t + Math.cos(angle) * len, v = y + dy * t + Math.sin(angle) * len;
    mark(u, v, len, 0.01 + rand() * 0.014, angle, 162 + rand() * 87, !0);
   }
 }
 for (let i = 0; i < 11; i++) twig(0.492, 0.438, i * 2.399 + 0.05, 0.125 + rand() * 0.121, 2); const tex = new T.DataTexture(pixels, n, n, T.RGBAFormat);
 return tex.name = "Arrival \xB7 raintree sprays", tex.magFilter = T.LinearFilter, tex.minFilter = T.LinearMipmapLinearFilter, tex.generateMipmaps = !0, tex.needsUpdate = !0, tex;
}
function glazing(material) {
 material.customProgramCacheKey = () => "arrival-glass-v2", material.onBeforeCompile = (shader) => {
  const marker = "#include <opaque_fragment>"; if (!shader.fragmentShader.includes(marker)) return; const result = [
   "vec3 agV = normalize( vViewPosition );", "vec3 agR = inverseTransformDirection( reflect(-agV, normal), viewMatrix );", "vec3 agP = cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz;",
   "float agS = dot(agR.xz,vec2(4.17,6.80))+dot(agP.xz,vec2(.181,.074));", "float agCanopy = .105+.097*sin(agS*1.6)+.036*sin(agS*7.86)+.009*sin(agS*38.52);",
   "float agSky = smoothstep(agCanopy-.022,agCanopy+.038,agR.y);", "float agF = pow(1.0-clamp(dot(agV,normal),0.0,1.0),3.0);", "float agOffset=agR.y+.046*sin(agS*3.34);",
   "vec3 agLow=mix(vec3(.081,.092,.083),vec3(.021,.05,.035),smoothstep(-.240,-.013,agOffset));", "vec3 agHigh=mix(vec3(.42,.545,.603),vec3(.248,.396,.481),smoothstep(.10,.67,agR.y));",
   "vec3 agGloss=mix(agLow,agHigh,agSky);", "float agOver=smoothstep(2.1,4.25,agP.y);", "float agFloor=1.0-smoothstep(-.080,.037,agR.y);",
   "vec3 agPorch=mix(agGloss,vec3(.018,.031,.031),smoothstep(.052,.319,agR.y));", "agPorch+=vec3(.037,.043,.042)*agFloor;", "outgoingLight+=mix(agPorch,agGloss,agOver)*(.235+.35*agF);"
    ].join(`
`);
    shader.fragmentShader = shader.fragmentShader.replace(marker, result + `
` + marker);
 };
}
const labels = {
 cafeBoard: [1714, 361, 328, 68, "FM Cafe", 16777215, "cafeBoard"],
 kkb: [0, 0, 1240, 72, "BANGUNAN TAN SRI KHAW KAI BOH", 1528201], kkbZh: [0, 74, 720, 90, "\u4E39\u65AF\u91CC\u8A31\u555F\u8B28\u6A13", 1593732],
 kkbRoof: [0, 166, 1550, 80, "UNIVERSITI PENGURUSAN DAN TEKNOLOGI TUNKU ABDUL RAHMAN", 5148081, "kkbRoof"], ttss: [0, 250, 1480, 85, "BANGUNAN TUN TAN SIEW SIN", 2182512],
 tower: [1560, 0, 150, 584, "\u62C9\u66FC\u7406\u5DE5\u5927\u5B78", 1462918, "column"], age: [1250, 0, 292, 80, "EST. 1969", 12244715], motto: [0, 340, 700, 219, "BEYOND", 16777199, "motto"],
 cyber: [0, 565, 1600, 86, "BANGUNAN TUN DR LING LIONG SIK", 1532312], ttssDoor: [0, 658, 940, 115, "BANGUNAN TUN TAN SIEW SIN", 2240311, "title"], fm: [1604, 590, 430, 430, "fm", 3613977, "coin"],
 menu: [1245, 656, 350, 356, "NASI LEMAK", 16377801, "menu"], plaque: [0, 795, 870, 191, "BEYOND EDUCATION", 16248540, "mural"], gate: [730, 350, 680, 132, "CYBER CENTRE", 14872565],
 crest: [1712, 0, 299, 348, "", 16777215, "crest"]
}; [..."\u6566\u9673\u4FEE\u4FE1\u6A13"].forEach((ch, i) => { labels["ttss" + i] = [904 + i % 2 * 165, 786 + Math.floor(i / 2) * 76, 162, 76, ch, 5398373, "han"]; });
function labelAtlas(T, lite) {
 if (typeof document > "u") return null; const c = document.createElement("canvas"), s = lite ? 0.75 : 1; c.width = 2048 * s, c.height = 1024 * s; const g = c.getContext("2d"); g.scale(s, s);
 const family = '"Noto Sans CJK TC", "Microsoft JhengHei", "PingFang TC", "Noto Sans CJK SC", sans-serif'; for (const [x, y, w, h, txt, ink, role] of Object.values(labels)) {
  g.save(), g.translate(x, y), g.beginPath(), g.rect(1, 1, w - 2, h - 2), g.clip(), g.fillStyle = "#" + ink.toString(16).padStart(6, "0"), g.textAlign = "center", g.textBaseline = "middle";
  const type = (str, u, v, pix, max, face = "Arial, sans-serif", weight = 700) => {
   g.font = weight + " " + pix + "px " + face; const k = Math.min(1.55, max / Math.max(1, g.measureText(str).width)); g.save(), g.translate(u, v), g.scale(k, 1), g.fillText(str, 0, 0), g.restore();
  }, disk = (u, v, r, col) => {
   g.fillStyle = col, g.beginPath(), g.arc(u, v, r, 0, Math.PI * 2), g.fill();
  }; if (role === "crest")
   g.beginPath(), g.moveTo(22, 24), g.lineTo(w - 22, 24), g.lineTo(w - 25, h * 0.5), g.bezierCurveTo(w - 34, h * 0.81, w * 0.67, h * 0.9, w * 0.5, h - 18), g.bezierCurveTo(w * 0.25, h * 0.875, 30, h * 0.8, 22, h * 0.43), g.closePath(), g.fillStyle = "#f8f6ee", g.fill(), g.lineWidth = 11, g.strokeStyle = "#1d4f7a", g.stroke(), g.clip(), g.fillStyle = "#af1b2f", g.fillRect(12, 12, w - 24, 77), g.fillStyle = "#fff5db", type("1969", w / 2, 58, 39, 154), g.fillStyle = "#dfc586", g.fillRect(12, 89, w - 24, 8), g.fillStyle = "#af1b2f", type("TAR", w / 2, 154, 74, 180), g.fillStyle = "#217296", type("UMT", w / 2, 230, 68, 150);
  else if (role === "column") {
   const chars = [...txt], count = chars.length, pix = Math.min(h * 0.208, h * 0.82 / count);
   chars.forEach((v, i) => type(v, w / 2, h * (i + 0.52) / count, pix, Math.min(w * 0.87, pix), family));
  }
  else if (role === "han")
   type(txt, w / 2, h * 0.55, h * 0.865, h * 0.9, '"Noto Serif CJK TC",' + family);
  else if (role === "title")
   g.fillStyle = "#af1b2f", type("TAR", w * 0.42, h * 0.265, 60, 152), g.fillStyle = "#217296", type("UMT", w * 0.595, h * 0.265, 60, 152), g.fillStyle = "#273136", type(txt, w / 2, h * 0.781, 42, w - 40);
  else if (role === "coin") {
   disk(w / 2, h / 2, 209, "#442f23"), disk(w / 2, h / 2, 203, "#faeecb"), disk(w / 2, h / 2, 196, "#77583e"), disk(w / 2, h / 2, 191, "#f5e7c7"), g.fillStyle = "#3d291d", type("fm", w * 0.435, h * 0.37, 182, 198, "Georgia,serif", "italic 400"), type("cafe", w * 0.647, h * 0.539, 74, 142, "Georgia,serif", "italic 500"), g.strokeStyle = "#4c3021", g.lineWidth = 4;
   for (let i = -1; i <= 1; i++) { const px = w / 2 + 23 * i; g.strokeRect(px - 11, 273 + 14 * Math.abs(i), 22, 43 - 14 * Math.abs(i)); }
   type("FORT MARGHERITA", w / 2, h * 0.817, 19, 217);
  } else if (role === "menu" || role === "cafeBoard") {
   const wide = role === "cafeBoard";
   g.fillStyle = wide ? "#33241d" : "#f4ebd4";
   g.fillRect(0,0,w,h);
   g.fillStyle = wide ? "#ffdda5" : "#563628";
   type("Fort Margherita Cafe",w/2,wide?25:38,wide?26:30,w-24,"Georgia,serif","italic 600");
   if(wide) type("COFFEE    /    RICE    /    PASTA",w/2,53,12,240);
   else for(const [i,name] of ["COFFEE","PASTA","NASI LEMAK","DESSERTS"].entries()){
    const y=64+i*71;
    g.fillStyle="#392e29";g.fillRect(14,y,322,65);
    g.fillStyle="#fff1ce";type(name,138,y+31,23,206);
    disk(294,y+32,27,"#fff1ce");disk(294,y+32,20,["#71402c","#d69440","#bdd08a","#ac5541"][i]);
   }
  }
  else if (role === "motto")
   type(txt, w / 2, 53, 116, w - 25), g.fillStyle = "#bf1422", type("EDUCATION", w / 2, 166, 106, w - 25);
  else if (role === "mural") {
   g.fillStyle = "#193042", g.fillRect(0, 0, w, h), g.fillStyle = "#c6d6d1", type(txt, w / 2, h * 0.29, 65, w * 0.78); for (let i = 0; i < 27; i++)
    g.fillStyle = ["#7c5746", "#946543", "#446376", "#305167"][i % 4], g.fillRect(20 + 30.9 * i, 95 + 30 * Math.sin(i * 0.82), 28, 130);
  } else if (role === "kkbRoof")
   g.shadowColor = "rgba(15,30,39,.45)", g.shadowOffsetY = 2, g.shadowBlur = 2, type(txt, w / 2, h * 0.545, 52, w - 29);
  else
   g.shadowColor = "rgba(15,30,39,.45)", g.shadowOffsetY = 2, g.shadowBlur = 2, txt === "\u4E39\u65AF\u91CC\u8A31\u555F\u8B28\u6A13" ? [...txt].forEach((ch, i) => type(ch, (i + 0.5) * w / 7, h * 0.56, h * 0.8, w * 0.12, family)) : type(txt, w / 2, h * 0.545, h * 1.015, w - 29);
  g.restore();
 }
 const t = new T.CanvasTexture(c); return t.name = "KL arrival \xB7 bilingual signs painted in code", t.colorSpace = T.SRGBColorSpace, t.anisotropy = lite ? 2 : 4, t.needsUpdate = !0, t;
}
function labelRect(id, t0 = 0, t1 = 1) {
 if (!labels[id]) throw Error("Unknown arrival text " + id); const [x, y, w, h] = labels[id];
 return [(x + 1 + (w - 2) * t0) / 2048, 1 - (y + h - 1) / 1024, (w - 2) * (t1 - t0) / 2048, (h - 2) / 1024];
}
function arrivalFinishes(T, lite) {
 const n = lite ? 128 : 256, stucco = tile(T, n, (u, v, r) => 243 + r() * 12 - 4 * Math.sin(38 * u + Math.sin(v * 5)) - 6 * Math.sin(12.56 * v + u * 6.28), "mineral grain"), clay = tile(T, n, (u, v, r) => {
  const row = Math.floor(v * 12), x = (u * 5 + 0.5 * (row % 2)) % 1, y = v * 12 % 1, bond = Math.sin(17 * row + Math.floor(u * 5 + 0.5 * (row % 2)) * 87);
  return x < 0.037 || y < 0.084 ? 246 : 198 + r() * 18 + bond * 23 + Math.sin(y * 3.14) * 10;
 }, "brick bonds"), glass = tile(T, n, (u, v, r) => {
  const refl = 0.59 + 0.095 * Math.sin(u * 6.283 + Math.sin(v * 7)) + 0.077 * Math.sin(17 * u - v); return 146 + 62 * v + (v > refl ? 17 : 0) + 15 * Math.sin(u * 31.415) * Math.pow(v, 2) + r() * 4;
 }, "mottled tinted glass"), mat = (name, cfg = {}) => new T.MeshStandardMaterial({ name: "Arrival \xB7 " + name, vertexColors: !0, roughness: 0.83, ...cfg }), m = {
  wall: mat("cement and powder coat", { map: stucco }), metal: mat("aluminium", { roughness: 0.39, metalness: 0.28 }),
  glass: mat("heat-tinted curtain wall", { map: glass, roughness: 0.24, metalness: 0.16, emissive: 3361617, emissiveIntensity: 0.14 }),
  paired: mat("double sided shell", { map: stucco, side: T.DoubleSide }), brick: mat("brick and tile", { map: clay, side: T.DoubleSide }),
  skylight: mat("covered drive skylights", { color: 13032918, transparent: !0, opacity: 0.45, depthWrite: !1, side: T.DoubleSide, roughness: 0.23, metalness: 0.11 }),
  lamp: new T.MeshBasicMaterial({ name: "Arrival \xB7 fittings", vertexColors: !0, toneMapped: !1 }),
  text: new T.MeshBasicMaterial({ name: "Arrival \xB7 lettering", map: labelAtlas(T, lite), vertexColors: !0, toneMapped: !1, alphaTest: 0.32 }),
  spray: mat("soft foliage tips", { map: leafSpray(T, lite), side: T.DoubleSide, alphaTest: 0.42, roughness: 0.92, emissive: 2966051, emissiveIntensity: 0.23 }),
  leaf: mat("boughs and planting", { side: T.DoubleSide, emissive: 2832932, emissiveIntensity: 0.25 })
 }; return glazing(m.glass), lite || (m.brick.bumpMap = clay, m.brick.bumpScale = 0.012, m.wall.bumpMap = stucco, m.wall.bumpScale = 5e-3), m;
}
export { arrivalFinishes, labelRect };
