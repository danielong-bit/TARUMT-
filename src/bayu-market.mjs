import { bayuPlanting } from "./bayu-planting.mjs";
const { cos, sin, PI } = Math, recipes = [
 ["KOPI AIS", "KOPI   /   TEH", 3762527, 14664848, "drinks"], ["KUIH", "KUIH-MUIH", 12477257, 15385996, "tray"], ["NASI", "NASI LEMAK", 5665605, 15455333, "rice"],
 ["CENDOL", "GULA MELAKA", 3498840, 14538411, "ice"], ["STUDIO", "PRINT   /   PAPER", 5006461, 14980194, "print"], ["TOAST", "ROTI BAKAR", 10044467, 15768659, "bread"],
 ["TEH AIS", "TEH TARIK", 3298658, 15642977, "drinks"], ["DOUHUA", "TAU FU FAH", 9858383, 12176287, "tofu"]
], hex = (v) => "#" + v.toString(16).padStart(6, "0"), light = 15328988, steel = 10398632, dark = 3487541, soft = 10391158, stations = [
 // x,z, counter width, design, trim mode (upright/low/angled), drift
 [-4.03, 17.13, 2.35, 1, 1, 0.12], [-3.63, 13.61, 2.73, 0, 2, 0.04], [-3.98, 10.62, 2.39, 2, 0, -0.17], [3.92, 16.91, 2.57, 3, 0, -0.27], [3.67, 13.43, 2.72, 5, 1, 0.14],
 [3.63, 10.54, 2.39, 4, 2, 0.038], [-3.7, -10.67, 2.4, 7, 2, 0.1], [-3.92, -13.74, 2.65, 4, 0, -0.07], [-3.88, -17.65, 2.37, 3, 1, 0.12], [3.87, -10.58, 2.46, 1, 0, 0.11],
 [3.73, -14.12, 2.62, 6, 2, 0.04], [4.03, -18.26, 2.32, 2, 1, 0.08]
], bayuMarketStations = () => stations.map((s) => s.slice(0, 3));
function printAtlas(material) {
 const label = material("Bayu \xB7 student market printed cards", 15197137, 1024, 1536, (g, w, h) => {
  for (let n = 0; n < 8; n++) {
   const [title, sub, paint, accent, kind] = recipes[n];
   if (g.save(), g.translate(n % 2 * 512, Math.floor(n / 2) * 384), g.fillStyle = hex(paint), g.fillRect(0, 0, 512, 384), g.strokeStyle = hex(accent), g.lineWidth = 3, g.strokeRect(16, 16, 480, 352), g.font = "bold 21px Arial,sans-serif", g.textAlign = "center", g.textBaseline = "middle", g.fillStyle = "#fff6e2", g.fillText("B A Y U     /     0" + (n + 1), 256, 53), g.save(), g.translate(257, 154), g.strokeStyle = "#f6e8c8", g.fillStyle = hex(accent), g.lineWidth = 5, kind === "print")
    g.rotate(-0.23), g.strokeRect(-49, -53, 78, 93), g.rotate(0.43), g.fillRect(-26, -39, 74, 92), g.fillStyle = hex(paint), g.beginPath(), g.arc(11, -7, 16, 0, PI * 2), g.fill(), g.fillRect(-12, 26, 46, 4);
   else if (kind === "drinks")
    g.beginPath(), g.moveTo(-15, -54), g.lineTo(16, -7), g.lineTo(32, 17), g.stroke(), g.beginPath(), g.moveTo(-50, -27), g.lineTo(-37, 52), g.lineTo(38, 52), g.lineTo(50, -27), g.closePath(), g.fill(), g.stroke(), g.fillStyle = hex(paint), g.beginPath(), g.arc(0, 12, 19, 0, 2 * PI), g.fill();
   else if (kind === "rice" || kind === "bread")
    for (let i = 0; i < 3; i++)
     g.save(), g.translate(46 * (i - 1), 0), g.beginPath(), g.moveTo(-30, 41), g.lineTo(12, -42), g.lineTo(36, 41), g.closePath(), g.fill(), g.stroke(), g.restore();
   else {
    g.beginPath(), g.arc(0, -13, 58, 0, Math.PI), g.closePath(), g.fill(), g.stroke(), g.fillRect(-25, 47, 50, 7); for (let j = -1; j <= 1; j++)
     g.beginPath(), g.arc(j * 27, -30 - Math.abs(j) * 5, 10, 0, 2 * PI), g.fill();
   }
   g.restore(), g.font = "bold 76px Arial, sans-serif", g.fillStyle = "#fff6e1", g.fillText(title, 256, 266, 431), g.font = "bold 27px Arial,sans-serif", g.fillStyle = hex(accent), g.fillText(sub, 256, 329, 400), g.restore();
  }
 }); return label.emissive.set(16774101), label.emissiveMap = label.map, label;
}
function batch(T, parent, name) {
 const vertices = [], rgb = [], col = new T.Color();
 function tri(a, b, c, tone, strength = 1) {
  col.set(tone); for (const p of [a, b, c]) { const v = strength * (p[3] ?? 1); vertices.push(p[0], p[1], p[2]), rgb.push(col.r * v, col.g * v, col.b * v); }
 }
 function face(a, b, c, d, tone, strength = 1) { tri(a, b, c, tone, strength), tri(a, c, d, tone, strength); }
 function flush() {
  if (!vertices.length) return; const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3)), g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), g.computeVertexNormals(), g.computeBoundingSphere();
  const o = new T.Mesh(g, new T.MeshStandardMaterial({ name, vertexColors: !0, roughness: 0.92, side: T.DoubleSide })); o.name = name, o.receiveShadow = !0, parent.add(o);
 }
 return { tri, face, flush };
}
function marketStreet(T, ctx) {
 const { api, root, now, growth, B, C, quad, put, material, wood, shade, rod, connect, trim, warm, signLight, glass, info, rng } = ctx, lite = !!api.lite, current = batch(T, now, "Bayu \xB7 cotton bunting, cloth and folded paper"), late = batch(T, growth, "Bayu \xB7 frayed canvas, wet notices and fallen stock"), label = printAtlas(material), faded = label.clone(), fresh = label.clone();
 faded.name = "Bayu \xB7 washed market cards", faded.emissive.set(0), faded.emissiveIntensity = 0, faded.emissiveMap = null, faded.color.set(9274221), fresh.name = "Bayu \xB7 market placards", fresh.emissiveIntensity = 0.103, label.emissiveIntensity = 0.115;
 for (const mat of [label, fresh, faded]) mat.userData.bayuTrim = !0; const paper = material("Bayu \xB7 faded flyers", 12695978, 256, 512, (g, w, h) => {
  g.fillStyle = "#d1c3a0", g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) {
   const x = 18 + i % 2 * 112, y = 12 + Math.floor(i / 2) * 103; g.fillStyle = ["#345359", "#ad684b", "#a3966c"][i % 3], g.fillRect(x, y, 95, 37); for (let j = 0; j < 5; j++)
    g.fillStyle = j === 4 ? "#8a4c31" : "#736c60", g.fillRect(x + 1, y + 42 + j * 9, 77 - j % 2 * 12, 3);
  }
 }), globe = new T.IcosahedronGeometry(0.5, 0), cup = new T.CylinderGeometry(0.52, 0.4, 1, 9), tin = new T.CylinderGeometry(0.5, 0.5, 1, 9), bottle = (x, y, z, w, h, color, phase = now, geo = tin) => put(geo, x, y, z, w, h, w, color, 0, 0, 0, phase, trim), lighting = [17.8, 0.3, -14.2], flags = [12.3, -5.99, -18.8], colors = [12145720, 5601417, 12819270, 5207396, 14538936, 8476234, 4350073, 5403478];
 for (const [n, z] of [...lighting, ...flags].entries()) {
  const bulbs = n < 3, sag = (bulbs ? 3.515 : 3.07) + (n === 2 ? 0.07 : 0), bias = n % 2 ? 0.215 : -0.215, end = 5.99, steps = bulbs ? 15 : 22, at = (u) => [end * u, sag + (bulbs ? 0.36 : 0.5) * u * u, z + bias * u];
  for (const s of [-1, 1]) { const p = at(s); rod(p[0], (p[1] + 4.17) / 2, p[2], 0.043, 4.17 - p[1], 0.043, 4539968), rod(p[0], p[1], p[2], 0.19, 0.063, 0.061, 4539968); }
  for (let j = 0; j < steps; j++) {
   const a = 2 * j / steps - 1, b = 2 * (j + 1) / steps - 1; connect(at(a), at(b), 0.012, 0.013, 4473147); const [x, y, zz] = at((a + b) * 0.5); if (bulbs)
    bottle(x, y - 0.041, zz, 0.047, 0.086, 3881268, root), put(globe, x, y - 0.098, zz, 0.091, 0.102, 0.093, 16775654, 0, 0, 0, root, signLight);
   else {
    const tone = colors[(j * 3 + n * 5) % colors.length], u = 0.31 + 0.055 * rng(), d = 0.204 + 0.032 * rng(), s = 0.06 * sin(n + j); for (const aged of [!1, !0]) {
     if (aged && (j + n * 17) % 5 !== 0) continue;
     const part = aged ? late : current, w = aged ? 0.57 * u : u, tilt = aged ? 0.18 : 0.015, top = (u0) => [x + w * u0, y + u0 * x * 0.023, zz + 0.04 * u0], mid = (u0) => [x + w * u0 - tilt * 0.13, y - d * 0.5 + u0 * x * 0.023, zz + s * 0.63 + u0 * 0.059], foot = (u0) => [x + w * (u0 + 0.04) - tilt * 0.43, y - d - tilt + u0 * (tilt + x * 0.023), zz + s * 0.95 + u0 * 0.063];
     part.face(top(-0.5), top(0.5), mid(0.5), mid(-0.5), tone, aged ? 0.27 : 0.94), part.face(mid(-0.5), mid(0.5), foot(0.5), foot(-0.5), j % 4 === 0 ? 15128504 : tone, aged ? 0.33 : 0.84), aged && part.tri(foot(0.21), foot(0.48), [x + 0.017, y - d - 0.29, zz + 0.025], tone, 0.35);
    }
   }
  }
 }
 info.stringRows = lighting.length + flags.length; for (const [i, station] of stations.entries()) {
  const [x, z, w, id, style, offset] = station, [name, menu, paint, accent, kind] = recipes[id], s = Math.sign(x), X = (t) => x - s * t, Z = (u) => z + s * u, bar = (t, y, u, d, h, l, color, group = root, a2 = 0) => rod(X(t), y, Z(u), d, h, l, color, a2, group), prop = (t, y, u, d, h, l, color, phase = now, a2 = 0) => bar(t, y, u, d, h, l, color, phase, a2), drum = (t, y, u, d, h, color, group = now, geo = tin) => bottle(X(t), y, Z(u), d, h, color, group, geo), front = (m, t, y, u, l, h, phase = root) => quad(
   m, [X(t), y - h / 2, Z(u - l / 2)], [X(t), y - h / 2, Z(u + l / 2)], [X(t), y + h / 2, Z(u + l / 2)], [X(t), y + h / 2, Z(u - l / 2)], 0, 1, 0, 1, phase
  ), card = (t, y, u, l, h, phase = root, twist = 0) => {
   const U = id % 2 * 0.5, V = 1 - (Math.floor(id / 2) + 1) * 0.25, p = (a2, b) => [X(t + twist * 0.25 * a2), y + h * b + twist * a2, Z(u + l * a2)];
   quad(phase === growth ? faded : phase === now ? fresh : label, p(-0.5, -0.5), p(0.5, -0.5), p(0.5, 0.5), p(-0.5, 0.5), U + 3e-3, U + 0.497, V + 3e-3, V + 0.247, phase);
  }, cut = (w - 0.11) * 0.5;
  info.market.push({ x, z, w, flavor: kind }), api.block(x, z, 0.91, w), shade(x, z, 1.98, w * 1.49), bar(0, 0.849, 0, 0.907, 0.058, w, 13618624), bar(0.457, 0.836, 0, 0.026, 0.074, w, 9279894), bar(-0.416, 0.904, 0, 0.039, 0.076, w, 12105645), bar(0, 0.31, 0, 0.796, 0.038, w - 0.1, 7502193), bar(0.339, 0.542, 0, 0.061, 0.53, w - 0.16, 5725014);
  for (const a2 of [-1, 1]) for (const v of [-1, 1])
   bar(a2 * 0.369, 0.456, v * cut, 0.053, 0.779, 0.049, steel), bar(a2 * 0.369, 0.093, v * cut, 0.059, 0.102, 0.068, dark);
  for (const e of [-1, 1])
   bar(-0.08, 0.557, e * cut, 0.787, 0.46, 0.04, 7961713), bar(-0.071, 0.774, e * cut, 0.79, 0.034, 0.063, 11844533);
  for (const aged of [!1, !0]) {
   let point = function(j, k) {
    const f = j / segments, floor = 0.088 + 0.012 * cos(j * 1.8), pull = aged ? Math.max(0, 0.9 - Math.abs(f - 0.59) * 2.14) : 0, wave = 0.022 * sin(j * 1.85 + i * 0.7) * k, y = 0.8 * (1 - k) + k * floor - pull * 0.64 * (1 - k) + pull * 0.037 * (sin(j * 0.72) + 2.4) * k;
    return [ X(0.415 + wave + 0.032 * pull), y, Z((f - 0.5) * (w - 0.056)), (1 - k * 0.52) * (0.84 + 0.16 * cos(j + 0.27)) * (aged ? 0.46 : 1) ];
   }; const segments = lite ? 14 : 32, fac = aged ? late : current; for (let j = 0; j < segments; j++) for (let k = 0; k < 3; k++) {
    const bands = [0, 0.12, 0.86, 1], tone = k === 1 ? aged ? 8942428 : paint : aged ? 7956297 : accent;
    fac.face(point(j, bands[k]), point(j + 1, bands[k]), point(j + 1, bands[k + 1]), point(j, bands[k + 1]), tone);
   }
  }
  if (style !== 0) {
   const height = style === 1 ? 2.19 : 1.91; for (const e of [-1, 1])
    bar(-0.254, (height + 0.84) * 0.5, e * cut, 0.037, height - 0.84, 0.042, 7764335), bar(-0.254, 1.15, e * cut, 0.052, 0.084, 0.071, dark), bar(0.012, height, e * cut, 0.547, 0.036, 0.038, steel);
   if (bar(-0.254, height, 0, 0.033, 0.041, w - 0.027, 10066571), bar(0.204, height, 0, 0.091, 0.051, w - 0.079, 6844267), B(X(0.204), height - 0.037, z, 0.064, 0.033, w - 0.14, 16777215, 0, 0, 0, root, warm), style === 1) {
    bar(-0.213, height + 0.01, 0, 0.471, 0.051, w - 0.073, paint); for (let q = 0; q < 7; q++) bar(0.069, height - 0.048, (q - 3) * w / 7, 0.046, 0.121, w / 7, q % 2 === 0 ? accent : paint, now);
    bar(0.11, height - 0.222, -cut * 0.62, 0.017, 0.42, 0.556, 6776413), card(0.123, height - 0.222, -cut * 0.62, 0.557, 0.419);
   }
   style === 2 && front(paper, -0.2, 1.58, 0.68, 0.25, 0.464, now);
  }
  if (style !== 1 && (bar(0.279, 1.09, -cut * 0.69, 0.081, 0.41, 0.08, dark), bar(0.277, 0.89, -cut * 0.69, 0.214, 0.018, 0.357, dark), card(0.34, 1.19, -cut * 0.69, 0.465, 0.35, now), i % 3 !== 0 && card(0.34, 1.161, -cut * 0.69, 0.465, 0.35, growth, -0.17)), (style === 1 || i % 2 === 0) && card(0.469, 0.522, 0.12, 0.598, 0.452, now), i % 2 === 0 && card(0.471, 0.407, 0.18, 0.532, 0.398, growth, 0.21), kind === "drinks" || kind === "ice") {
   for (let j = 0; j < 2; j++) {
    const u = -0.22 + 0.56 * j;
    drum(-0.087, 1.175, u, 0.434, 0.552, j === 0 ? 9478266 : 12748107), drum(-0.087, 1.439, u, 0.464, 0.058, light), drum(-0.087, 1.487, u, 0.114, 0.055, 10588515), drum(-0.087, 0.917, u, 0.462, 0.069, 6843739), prop(0.158, 1.042, u, 0.153, 0.049, 0.047, 3357236), prop(0.215, 1.038, u, 0.041, 0.137, 0.048, 15526885), drum(-0.087, 1.224, u, 0.446, 0.073, 15460311);
   }
   for (let j = 0; j < 3; j++) {
    const u = 0.701 + 0.124 * j; drum(0.011, 1.07, u, 0.121, 0.36, light, now, cup); for (let k = 1; k < 4; k++) drum(0.011, 1.13 + k * 0.039, u, 0.135, 0.012, 12895406);
   }
   if (!lite) for (let j = 0; j < 4; j++)
    drum(0.291, 0.961, -0.28 + j * 0.163, 0.116, 0.16, j % 2 ? 14532485 : 10122822, now, cup), drum(0.291, 1.032, -0.28 + j * 0.163, 0.129, 0.022, light), drum(0.281, 1.091, -0.28 + j * 0.163, 0.013, 0.136, 7682358);
  } else if (kind === "tray" || kind === "bread") {
   for (const e of [-1, 1])
    bar(0.371, 1.15, e * 0.556 + 0.19, 0.023, 0.54, 0.03, steel), bar(-0.159, 1.15, e * 0.556 + 0.19, 0.025, 0.54, 0.03, steel), bar(0.103, 1.422, e * 0.556 + 0.19, 0.57, 0.033, 0.031, light);
   bar(0.355, 1.422, 0.19, 0.058, 0.03, 1.144, steel), front(glass, 0.371, 1.163, 0.19, 1.115, 0.501); for (const v of [0, 1]) {
    const y = 0.904 + 0.235 * v; bar(0.078, y, 0.19, 0.574, 0.034, 1.135, 13221802); const pastries = [13347188, 11256701, 12153172, 14592134, 15325880, 8163956];
    for (let k = 0; k < 6; k++) for (let j = 0; j < (lite ? 1 : 2); j++) {
     const u = k * 0.178 - 0.261; prop(0.195 - 0.235 * j, y + 0.068, u, 0.184, 0.093, 0.144, kind === "tray" ? pastries[(i + k + v) % 6] : 13206594, now, 0.034 * (rng() - 0.5));
    }
   }
  } else if (kind === "rice" || kind === "tofu") {
   drum(-0.119, 1.116, 0.403, 0.556, 0.451, 12171171, root), drum(-0.119, 1.354, 0.403, 0.581, 0.048, 10197640, root), drum(-0.119, 1.399, 0.403, 0.098, 0.071, 4343618, root);
   for (const e of [-1, 1]) bar(-0.114, 1.223, 0.403 + e * 0.302, 0.126, 0.049, 0.123, 5196353); prop(0.018, 0.899, -0.359, 0.67, 0.031, 0.658, soft);
   for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) {
    const d = 0.071 + 0.194 * u, l = -0.358 + v * 0.203, tone = kind === "rice" ? 12163436 : 14931640, a2 = [X(d + 0.075), 0.917, Z(l + 0.09)], b = [X(d + 0.075), 0.917, Z(l - 0.09)], c = [X(d - 0.082), 0.917, Z(l - 0.09)], e = [X(d - 0.082), 0.917, Z(l + 0.09)], crest = [X(d - 0.02), 1.057 + rng() * 0.04, Z(l - 0.018)];
    current.tri(a2, b, crest, tone), current.tri(b, c, crest, tone, 0.8), current.tri(c, e, crest, tone, 0.92), current.tri(e, a2, crest, 7042628);
   }
  } else {
   for (let q = -1; q <= 1; q++) for (let n = 0; n < 3; n++)
    prop(0.091, 0.909 + n * 0.061, q * 0.445 + 0.101, 0.37, 0.058, 0.273, [paint, light, accent][(q + n + i + 2) % 3], now, (rng() - 0.5) * 0.174);
   for (let n = 0; n < 4; n++)
    prop(-0.357, 1.207, -0.405 + n * 0.358, 0.077, 0.61, 0.281, 7821121), prop(-0.312, 1.209, -0.405 + n * 0.358, 0.028, 0.549, 0.227, n % 2 === 0 ? 14727289 : 9481900);
  }
  const a = 0.786 + offset * 0.33; if (prop(0.275, 0.954, a, 0.242, 0.133, 0.262, dark), prop(0.299, 1.023, a, 0.164, 0.018, 0.205, 11518383), i % 3 !== 0) {
   const underX = X(-1.334), underZ = Z(-0.43), cooler = i % 2 === 0 ? 5342347 : 7572573;
   bar(-1.334, 0.343, -0.43, 0.63, 0.587, 0.81, cooler), bar(-1.334, 0.64, -0.43, 0.674, 0.081, 0.88, 14277053), bar(-1.011, 0.521, -0.43, 0.057, 0.087, 0.184, 4740172), api.block(underX, underZ, 0.683, 0.874), shade(underX, underZ, 1.33, 1.54);
  }
  if (prop(0.07, 0.887, 0.18, 0.342, 8e-3, 0.29, 12168071, growth, 0.2), prop(0.076, 0.899, 0.16, 0.297, 0.011, 0.239, 10063730, growth, 0.28), i % 2 && (put(cup, X(0.149), 0.955, Z(-0.15), 0.114, 0.183, 0.112, 8812382, 0.72, 1.59, 0.1, growth, trim), put(cup, X(0.269), 0.928, Z(-0.41), 0.11, 0.135, 0.11, 8225907, 0.7, 1.76, 0.2, growth, trim), prop(0.01, 0.077, 0.27, 0.607, 0.045, 0.513, 5990481, growth, 0.18)), style !== 0) {
   const y = style === 1 ? 2.19 : 1.91;
   connect([X(0.18), y - 0.035, Z(0.64)], [X(0.19), y - 0.545, Z(0.03)], 0.025, 0.027, 5854021, growth), connect([X(0.19), y - 0.545, Z(0.03)], [X(0.109), y - 0.616, Z(-0.14)], 0.025, 0.027, 6968384, growth);
  }
 }
 for (const s of [-1, 1]) for (const e of [-1, 1]) {
  const x = 4.72 * s, z = 5.29 * e, b = (dx, y, dz, w, h, l, colour, group = root, finish = trim, angle = 0) => B(x + dx, y, z + dz, w, h, l, colour, angle, 0, 0, group, finish);
  b(0, 0.799, 0, 1.033, 0.082, 2.24, 16046779, root, wood); for (const v of [-1, 1])
   b(0, 0.428, v * 0.827, 0.099, 0.73, 0.116, 7958368), b(0, 0.084, v * 0.827, 0.794, 0.068, 0.129, 5199183);
  api.block(x, z, 1.063, 2.22), shade(x, z, 2.11, 3.01); for (const a of [-1, 1]) {
   const d = 0.829 * a; for (const j of [-1, 0, 1]) b(d + 0.142 * j, 0.459, 0, 0.136, 0.071, 2.1, 13217933, root, wood); for (const j of [-1, 1]) b(d, 0.248, j * 0.793, 0.161, 0.406, 0.104, 5133390);
   api.block(x + d, z, 0.441, 2.14), shade(x + d, z, 0.877, 2.738);
  }
  b(-0.083, 0.854, 0.18, 0.39, 0.027, 0.297, 4743510, now, trim, 0.187 * s), b(-0.086, 0.873, 0.18, 0.359, 0.013, 0.269, 15261640, now, trim, 0.16 * s), b(-0.083, 0.85, 0.19, 0.39, 0.019, 0.297, 9538154, growth, trim, 0.203 * s), b(0.194, 0.859, 0.28, 0.19, 9e-3, 0.023, 2698281, now, trim, 0.63), bottle(x - 0.29, 0.919, z - 0.481, 0.134, 0.153, 9724989, now, cup), bottle(x - 0.29, 1.001, z - 0.481, 0.141, 0.021, light, now);
 }
 for (const side of [-1, 1]) for (const s of [-1, 1]) {
  const x = side * 18.65, z = s * 6.64; for (let j = -1; j <= 1; j++) B(x + j * 0.229, 0.463, z, 0.213, 0.104, 3.47, 14733228, 0, 0, 0, root, wood);
  for (const j of [-1, 1]) rod(x, 0.233, z + j * 1.23, 0.697, 0.413, 0.17, 5462100); rod(x + side * 0.291, 0.784, z, 0.078, 0.478, 3.45, 9661009), api.block(x, z, 0.74, 3.49), shade(x, z, 1.52, 4.76);
 }
 const recycleX = -5.86, recycleZ = 18.1, binStep = 0.412, waste = [
  ["TRASH", "SAMPAH", 4079936], ["PAPER", "KERTAS", 3245239], ["PLASTIC", "PLASTIK", 14190658], ["ALUMINIUM", "TIN", 13546320]
 ], wasteLabel = material("Bayu \xB7 recycling bank plates", 16777215, 768, 192, (g, w, h) => {
  const size = w / 4; for (const [i, [en, ms, c]] of waste.entries()) {
   const x = size * (i + 0.5);
   g.fillStyle = hex(c), g.fillRect(i * size, 0, size, h), g.fillStyle = i === 3 ? "#242722" : "#f9f5e9", g.textAlign = "center", g.textBaseline = "middle", g.font = "bold 30px Arial", g.fillText(en, x, 73, size - 16), g.font = "bold 23px Arial", g.fillText(ms, x, 118, size - 17);
  }
 }); wasteLabel.userData.bayuTrim = !0; for (const [i, [, , c]] of waste.entries()) {
  const z = recycleZ + (1.5 - i) * binStep;
  rod(recycleX, 0.394, z, 0.459, 0.7, 0.397, c), rod(recycleX, 0.063, z, 0.426, 0.036, 0.361, 4212036), rod(recycleX - 0.017, 0.753, z, 0.429, 0.019, 0.304, 2895918); for (const edge of [-1, 1])
   B(recycleX, 0.805, z + edge * 0.169, 0.433, 0.035, 0.061, 12172988, 0, -0.15, 0, root, trim), B(recycleX + edge * 0.164, 0.805 - edge * 0.0247, z, 0.104, 0.035, 0.282, 12831174, 0, -0.15, 0, root, trim);
  const x = recycleX + 0.231, u0 = i * 0.25 + 8e-3, u1 = (i + 1) * 0.25 - 8e-3;
  quad(wasteLabel, [x, 0.402, z + 0.159], [x, 0.402, z - 0.159], [x, 0.643, z - 0.159], [x, 0.643, z + 0.159], u0, u1, 0.03, 0.97, root);
 }
 return api.block(recycleX, recycleZ, 0.462, 1.64, 0, { minY: 0.04, maxY: 0.85 }), info.recycling = { x: recycleX, z: recycleZ, w: 0.462, d: 1.64, count: waste.length }, current.flush(), late.flush(), bayuPlanting(T, ctx), { update(blend) {
  label.emissiveIntensity = 0.115 * (1 - blend);
 } };
}
export { bayuMarketStations, marketStreet };
