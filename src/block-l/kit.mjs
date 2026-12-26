import { anchor, tile, top } from "./placement.mjs";
import { createArt, wallMaps } from "./surfaces.mjs";
const PI = Math.PI, H = PI * 0.5, clamp01 = (x) => Math.max(0, Math.min(1, x));
function rounded(T, lite) {
 const p = [], uv = [], idx = [], N = lite ? 1 : 2, n = 4 * (N + 1); for (const [row, [y, inset]] of [[-0.5, 0.018], [-0.3, 0], [0.28, 0], [0.5, 0.014]].entries())
  for (let i = 0; i < n; i++) {
   const k = Math.floor(i / (N + 1)), a = (k + i % (N + 1) / N) * H, x = (k === 0 || k === 3 ? 0.422 : -0.422) + (0.078 - inset) * Math.cos(a), z = (k < 2 ? 0.422 : -0.422) + (0.078 - inset) * Math.sin(a);
   if (p.push(x, y, z), uv.push(x + 0.5, z + 0.5), row) { const a2 = (row - 1) * n + i, b = (row - 1) * n + (i + 1) % n; idx.push(a2, a2 + n, b, b, a2 + n, b + n); }
  }
 for (let i = 1; i < n - 1; i++) idx.push(0, i, i + 1, 3 * n, 3 * n + i + 1, 3 * n + i); return geo(T, p, uv, idx);
}
function geo(T, p, uv, idx, rgb) {
 const g = new T.BufferGeometry();
 return g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals(), rgb && g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), g;
}
function chairBack(T, lite) {
 // Moulded chair in the DSA hall photograph. Cut the two windows and
 // perforated centre rib before curving the shared shell around the seat.
 const contour = (points, side = 1) => points.map(([x, y]) => new T.Vector2(side * x, y));
 const edge = [[.39, -.46], [.43, .26], [.42, .36], [.39, .42], [.33, .46], [.19, .48]];
 const outline = [...contour(edge), new T.Vector2(0, .49), ...contour(edge, -1).reverse(), new T.Vector2(0, -.46)];
 const opening = [[.117, -.32], [.265, -.32], [.316, -.285], [.333, -.22],
  [.344, .092], [.319, .166], [.257, .202], [.102, .219], [.088, .193]];
 const holes = [contour(opening), contour(opening, -1)];
 if (!lite) for (const side of [-1, 1]) for (const y of [-.235, -.07, .095]) {
  holes.push(contour([[.02, y], [.046, y], [.046, y + .1], [.02, y + .1]], side));
 }
 const p = [], uv = [], idx = T.ShapeUtils.triangulateShape(outline, holes).flat();
 for (const { x, y } of [...outline, ...holes.flat()]) {
  p.push(x, y, .205 + .34 * y - 3.1 * x * x);
  uv.push(x + .5, y + .5);
 }
 return geo(T, p, uv, idx);
}
function petal(T) {
 return geo(
  T, [-0.5, 0, 0, -0.14, 0.16, -0.46, 0.33, 0.11, -0.29, 0.5, 0, 0, 0.33, 0.11, 0.29, -0.14, 0.16, 0.46, 0, -0.18, 0], [0, 0.5, 0.36, 0, 0.83, 0.21, 1, 0.5, 0.83, 0.79, 0.36, 1, 0.5, 0.5],
  [0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6]
 );
}
function blade(T) {
 const x = [-0.62, -0.51, -0.15, -0.11, 0.4, 0.56, 0.6], p = [], uv = [], idx = []; for (let l = 0; l < x.length; l++) {
  const width = [0.12, 0.43, 0.485, 0.46, 0.48, 0.39, 0.11][l]; for (const s of [-1, 1])
   p.push(x[l], s * 0.13 * x[l], s * width + x[l] * 0.18), uv.push(x[l] + 0.5, (s + 1) / 2);
  if (l) { const b = l * 2; idx.push(b - 2, b - 1, b + 1, b + 1, b, b - 2); }
 }
 return geo(T, p, uv, idx);
}
const marker = "#include <lights_fragment_maps>", indirect = `
#if defined( RE_IndirectDiffuse )
 vec3 yyP=((vec4(geometryPosition,1.)-viewMatrix[3])*viewMatrix).xyz;
 float yyY=yyP.y;
 float yyWest=mix(-56.80,-61.20,1.-smoothstep(-7.,-6.,yyP.z));
 float yyWidthMin=min(yyP.x-yyWest,-45.85-yyP.x);
 float yyDepthMin=min(yyP.z+22.65,18.3-yyP.z);
 float yyMask=smoothstep(-.24,.6,min(yyWidthMin,yyDepthMin))*(1.-smoothstep(3.73,4.28,yyY));
 float yySky=1.-smoothstep(.2,4.05,abs(yyP.x+45.93));
 float yyTop=clamp((yyY-.2)*.32,0.,1.);
 float yyLane=.5+.5*cos(yyP.x*1.666+4.2)*cos(yyP.z*1.545);
 // Diffuse spill from the service windows, with a cooler open side.
 float yyWestPass=1.-smoothstep(.55,3.15,abs(yyP.x+58.2));
 yyWestPass*=smoothstep(-19.,-17.,yyP.z)*(1.-smoothstep(-6.6,-4.8,yyP.z));
 float yyNorthPass=(1.-smoothstep(.5,3.,abs(yyP.z+19.6)))*(1.-smoothstep(-52.7,-51.,yyP.x));
 float yyShop=max(yyWestPass,yyNorthPass);
 float yyLed=(1.-smoothstep(1.,6.,length(yyP.xz-vec2(-47.,12.6))))*(1.-smoothstep(3.8,5.5,yyP.y));
 vec3 yyWarm=vec3(1.,.952,.846)*(.58+.47*yyLane*yyTop+1.3*yyShop);
 vec3 yySpill=vec3(.47,.30,.65)*yyLed;
 irradiance+=yyMask*(vec3(.15,.21,.28)*(.33+yySky)+yyWarm*yyPower)+yySpill*yyPower;
 // The nearest recessed light gives the lacquer a soft moving glint.
 // Project the reflected eye ray onto the 3.19 m ceiling above the slab.
 #ifdef YUM_LAMINATE
  vec3 yyRay=reflect(-geometryViewDir,geometryNormal)*mat3(viewMatrix);
  if(yyRay.y>.10 && yyMask>0. && yyPower>0.){
   vec2 yyCeil=yyP.xz+yyRay.xz*((yyCeilingY-yyY)/yyRay.y);
   bool yySouth=yyCeil.y>7.75;
   vec2 yyD=abs(yyCeil-vec2(-50.1,yySouth?8.7:-19.5));
   yyD.y=abs(mod(yyD.y+1.5,3.)-1.5);
   if(yySouth){
    yyD.x=min(yyD.x,min(abs(yyCeil.x+53.1),abs(yyCeil.x+55.5)));
   }else{
    yyD.x=min(yyD.x,abs(yyCeil.x+46.5));
    if(yyCeil.y>-18.) yyD.x=min(yyD.x,abs(yyCeil.x+54.3));
    if(yyCeil.y>-18. && yyCeil.y<-6.41) yyD.x=min(yyD.x,abs(yyCeil.x+57.3));
   }
   float yyHit=smoothstep(-20.5,-19.5,yyCeil.y)*(1.-smoothstep(4.5,5.1,yyCeil.y)+smoothstep(8.,8.7,yyCeil.y));
   yyHit*=1.-smoothstep(17.7,18.4,yyCeil.y);
   float yyFalloff=dot(yyD,yyD);
   float yyGlint=.30*exp(-20.*yyFalloff)+.056*exp(-2.*yyFalloff);
   reflectedLight.indirectSpecular+=vec3(1.,.96,.89)*yyGlint*yyHit*yyMask*yyPower;
  }
 #endif
#endif
`;
function lighting(m, power, laminate) {
 if (laminate) m.defines = { ...m.defines, YUM_LAMINATE: 1, yyCeilingY: (top + tile + 3.19).toFixed(3) };
 const old = m.onBeforeCompile; m.onBeforeCompile = function(shader, renderer) {
    old.call(this, shader, renderer), shader.fragmentShader.includes(marker) && (shader.uniforms.yyPower = power, shader.fragmentShader = `uniform float yyPower;
` + shader.fragmentShader.replace(marker, marker + `
` + indirect));
 }, m.customProgramCacheKey = () => "block-l-indirect-v8";
}
function kit(T, a) {
 const lite = !!a.lite, power = { value: 1 }, art = createArt(T, lite), maps = wallMaps(T, lite), counts = { tables: 0, chairs: 0, stalls: 0, fans: 0, shopItems: 0, risers: 0, draws: 0, triangles: 0, instances: 0, lights: 0 };
 let prng = 38117823; const rand = () => (prng = Math.imul(1664525, prng) + 1013904223 >>> 0) / 4294967296, root = (host, label) => {
  const q = new T.Group(); return q.name = "Block L / " + label, q.position.y = tile, q.userData.gradeAnchor = [...anchor], (host ?? a.scene).add(q), q;
 }, base = root(a.scene, "Yum Yum Cafeteria"), now = root(a.present, "present"), then = root(a.after, "after");
 function cull(parent, name, far) {
  const lod = new T.LOD(), inner = new T.Group();
  return lod.name = "Block L / " + name, inner.name = lod.name + " / contents", lod.position.set(-51.3, 1, 0), inner.position.set(51.3, -1, 0), lod.addLevel(inner, 0), lod.addLevel(new T.Group(), far, 0.1), parent.add(lod), inner;
 }
 const roots = {
  shell: base, salon: cull(base, "dining room", lite ? 48 : 61), detail: cull(base, "close details", lite ? 30 : 42), present: cull(now, "open counters", lite ? 51 : 65),
  after: cull(then, "rain traces", lite ? 46 : 58)
 }, materials = /* @__PURE__ */ new Map();
 function material(kind) {
  if (materials.has(kind)) return materials.get(kind);
  const standard = (opt = {}) => new T.MeshStandardMaterial({ vertexColors: !0, roughness: 0.8, side: T.DoubleSide, ...opt }), bright = (opt = {}) => new T.MeshBasicMaterial({ vertexColors: !0, toneMapped: !1, side: T.DoubleSide, ...opt });
  let m; switch (kind) {
   case "metal":
    m = standard({ roughness: 0.45, metalness: 0.18 }); break;
   case "poly":
    m = standard({ roughness: 0.32, metalness: 0.035 }); break;
   case "coat":
    m = standard({ map: maps.coat, roughness: 0.76 }); break;
   case "column":
    m = standard({ map: maps.column, roughness: 0.6 }); break;
   case "acoustic":
    m = standard({ map: maps.acoustic, roughness: 0.92 }); break;
   case "ceramic":
    m = standard({ map: maps.ceramic, roughness: 0.5 }); break;
   case "checker":
    m = standard({ map: maps.checker, roughness: 0.52 }); break;
   case "pavers":
    m = standard({ map: maps.pavers, roughness: 0.66 }); break;
   case "clay":
    m = standard({ map: maps.clay, roughness: 0.82 }); break;
   case "rib":
    m = standard({ map: maps.rib, roughness: 0.6, metalness: 0.05 }); break;
   case "contact":
    m = bright({ map: maps.contact, transparent: !0, depthWrite: !1 }); break;
   case "awning":
    m = standard({ roughness: 0.16, transparent: true, opacity: 0.55, depthWrite: false }); break;
   case "glass":
    m = standard({ color: 13561845, roughness: 0.12, metalness: 0.08, transparent: !0, opacity: 0.165, depthWrite: !1 }); break;
   case "poster":
    m = standard({ map: art.map, roughness: 0.62, side: T.FrontSide }); break;
   case "screen":
    m = bright({ map: art.map, side: T.FrontSide }); break;
   case "lamp":
    m = bright(); break;
   case "rain":
    m = standard({ color: 6914965, roughness: 0.14, metalness: 0.08, transparent: !0, depthWrite: !1 }); break;
   default:
    m = standard();
  }
  return m.isMeshStandardMaterial && kind !== "rain" && lighting(m, power, kind === "poly"), m.name = "Block L / " + kind, materials.set(kind, m), m;
 }
 const shapes = {
  crown: new T.IcosahedronGeometry(.5, lite ? 0 : 1), box: new T.BoxGeometry(), round: rounded(T, lite), back: chairBack(T, lite), plane: new T.PlaneGeometry(), drum: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 8 : 12),
  stem: new T.CylinderGeometry(0.5, 0.5, 1, lite ? 5 : 7, 1, !0), cone: new T.CylinderGeometry(0.32, 0.5, 1, lite ? 7 : 12), leaf: petal(T), blade: blade(T)
 }; for (const g of Object.values(shapes)) {
  const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const light = clamp01(0.936 + 0.135 * p.getY(i)); c.push(light, light, light); }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
 }
 const batches = /* @__PURE__ */ new Map(), faces = /* @__PURE__ */ new Map(), rotors = [], quat = new T.Quaternion(), e = new T.Euler(), mat = new T.Matrix4(), pos = new T.Vector3(), dims = new T.Vector3(), vec = new T.Vector3(), axis = new T.Vector3(0, 1, 0), C = new T.Color();
 let layer = "shell"; const set = (s) => { if (!roots[s]) throw Error("Block L missing layer: " + s); layer = s; };
 function piece(kind, x, y, z, w, h, d, col, style = "paint", yaw = 0, rx = 0, rz = 0, rotation = null) {
  const key = layer + "/" + style + "/" + kind; batches.has(key) || batches.set(key, { kind, style, layer, items: [] }); const b = batches.get(key); pos.set(x, y, z), dims.set(w, h, d);
  const q = rotation || quat.setFromEuler(e.set(rx, yaw, rz, "YXZ")), i = b.items.length; return b.items.push([mat.compose(pos, q, dims).clone(), col]), i;
 }
 const box = (...v) => piece("box", ...v), solid = (x, z, w, d, yaw = 0, range) => a.block?.(x, z, w, d, yaw, range), wall = (x, y, z, w, h, d, c, style = "coat", yaw = 0) => {
  box(x, y, z, w, h, d, c, style, yaw), solid(x, z, w, d, yaw);
 };
 function bar(A, B, w, c, style = "metal", diam = w, shape = "box") {
  const [x, y, z] = A, [u, v, s] = B; vec.set(u - x, v - y, s - z); const len = vec.length(); if (len < 1e-5) throw Error("Block L zero strut");
  quat.setFromUnitVectors(axis, vec.normalize()), piece(shape, (x + u) * 0.5, (y + v) * 0.5, (z + s) * 0.5, w, len, diam, c, style, 0, 0, 0, quat);
 }
 function panel(pts, c, style = "paint", uv = [0, 0, 1, 1], brightness = 1) {
  const key = layer + "/" + style; faces.has(key) || faces.set(key, { style, layer, p: [], uv: [], idx: [], rgb: [] }); const b = faces.get(key), k = b.p.length / 3, [l, t, r, v] = uv; C.set(c);
  for (let i = 0; i < pts.length; i++) {
   b.p.push(...pts[i]), b.uv.push(i === 0 || i === 3 ? l : r, i < 2 ? t : v); const a2 = Array.isArray(brightness) ? brightness[i] : brightness; b.rgb.push(a2 * C.r, a2 * C.g, a2 * C.b);
  }
  b.idx.push(k, k + 1, k + 2), pts.length === 4 && b.idx.push(k, k + 2, k + 3);
 }
 function horizontal(x0, x1, z0, z1, y, c, style = "ceramic", span = 2.4, shade = 1) {
  panel([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], c, style, [x0 / span, -z1 / span, x1 / span, -z0 / span], shade);
 }
 function artFace(id, x, y, z, w, h, yaw = 0, style = "poster", color = 16777215) {
  const u = Math.cos(yaw) * w / 2, v = -Math.sin(yaw) * w / 2, top = y + h / 2, bottom = y - h / 2; if (!art.uv[id]) throw Error("Missing authored panel: " + id);
  panel([[x - u, bottom, z - v], [x + u, bottom, z + v], [x + u, top, z + v], [x - u, top, z - v]], color, style, art.uv[id]);
 }
 function contact(x, z, w, d, level = 4e-3) { piece("plane", x, level, z, w, d, 1, 2432806, "contact", 0, -H); }
 function fan(x, y, z, seed) {
  piece("cone", x, y - 0.083, z, 0.136, 0.16, 0.136, 11512220, "metal"), piece("stem", x, y - 0.185, z, 0.035, 0.22, 0.035, 7695453, "metal"), piece("drum", x, y - 0.321, z, 0.228, 0.086, 0.228, 11842993, "metal"), piece("cone", x, y - 0.383, z, 0.152, 0.046, 0.152, 15854289, "paint", 0, PI);
  const b = counts.fans++, rot = seed * 1.27; for (let n = 0; n < 3; n++) {
   const theta = rot + n * PI * 2 / 3, arm = 0.373, i = piece("blade", x + arm * Math.cos(theta), y - 0.327, z - arm * Math.sin(theta), 0.487, 0.061, 0.153, 13422537, "paint", theta, 0.036);
   rotors.push({ i, b, theta, x, y: y - 0.327, z, arm });
  }
 }
 function support(id, x0, x1, z0, z1, y = 0, opts = {}) {
  a.support?.({ id, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, y: tile + y, gradeAnchor: [...anchor], priority: 8, ...opts });
 }
 function mount(layer2, mesh, name, style, cast = !0) {
  mesh.name = "Block L / " + name, mesh.receiveShadow = !["lamp", "screen", "contact"].includes(style), mesh.castShadow = cast && mesh.receiveShadow && !["glass", "awning", "rain", "poster"].includes(style) && (layer2 === "shell" || layer2 === "salon" && !lite), style === "contact" && (mesh.renderOrder = 1), style === "glass" && (mesh.renderOrder = 3), mesh.computeBoundingBox?.(), mesh.computeBoundingSphere?.(), roots[layer2].add(mesh), counts.draws++, counts.triangles += (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3 * (mesh.isInstancedMesh ? mesh.count : 1);
 }
 function finish(reducedMotion) {
  let fanMesh = null; for (const [key, b] of batches) {
   const { kind, style, items, layer: layer2 } = b, g = shapes[kind], q = new T.InstancedMesh(g, material(style), items.length);
   for (let i = 0; i < items.length; i++) { const [transform, col] = items[i]; q.setMatrixAt(i, transform), q.setColorAt(i, C.set(col)); }
   counts.instances += items.length, mount(layer2, q, kind === "blade" ? "fan rotors" : key, style, kind !== "blade"), kind === "blade" && (fanMesh = q, q.instanceMatrix.setUsage(T.DynamicDrawUsage));
  }
  for (const [key, b] of faces) { const g = geo(T, b.p, b.uv, b.idx, b.rgb); g.computeBoundingBox(), g.computeBoundingSphere(), mount(b.layer, new T.Mesh(g, material(b.style)), key, b.style); }
  const indicator = roots.present.children.find((q) => q.material?.name?.endsWith("lamp")) || roots.present.children[0]; let last = -1; return (t) => {
   const visible = a.present?.visible !== !1;
   if (power.value = visible ? Math.max(0, Math.min(1, indicator?.material?.opacity ?? 1)) : 0, !(!fanMesh || !Number.isFinite(t) || !visible || reducedMotion || last === t || !roots.salon.visible || fanMesh.layers.mask === 0)) {
    last = t; for (const r of rotors) {
     const ang = r.theta + t * (2.18 + r.b % 4 * 0.21);
     pos.set(r.x + r.arm * Math.cos(ang), r.y, r.z - r.arm * Math.sin(ang)), quat.setFromEuler(e.set(0.036, ang, 0, "YXZ")), dims.set(0.487, 0.061, 0.153), fanMesh.setMatrixAt(r.i, mat.compose(pos, quat, dims));
    }
    fanMesh.instanceMatrix.needsUpdate = !0;
   }
  };
 }
 return { T, a, lite, counts, rand, set, piece, box, solid, wall, bar, panel, horizontal, artFace, contact, fan, support, finish };
}
export { H, PI, kit };
