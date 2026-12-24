import { SKY } from "./sports-plan.mjs";
const footprint = `
float ovalRadius(vec2 p) {
 return length(vec2(p.x,max(abs(p.y)-${SKY.halfStraight},0.)));
}
float rubberMask(vec2 p){
 float r=ovalRadius(p);
 return smoothstep(${SKY.inner - 0.07},${SKY.inner},r) *
    (1.-smoothstep(${SKY.inner + SKY.laneWidth * SKY.lanes},${SKY.inner + SKY.laneWidth * SKY.lanes + 0.07},r));
}
`;
function fitRain(T, mirror, grain) {
 const street = mirror.geometry, track = new T.PlaneGeometry(40, 65), mat = mirror.material;
  return Object.assign(mat.uniforms, { onDeck: { value: !1 }, rainField: { value: grain } }), mat.fragmentShader = mat.fragmentShader.replace("void main() {", `
 uniform bool onDeck;
 uniform sampler2D rainField;
 ${footprint}
 void main() {
 if(onDeck){
   vec2 p=patchUv*vec2(1.,-1.);
   float ring=rubberMask(p);
   if(ring<.001)discard;
   vec3 low=texture2D(rainField,p*vec2(.17,.29)).rgb;
   vec3 high=texture2D(rainField,p*.71+low.rr*.07).rgb;
   float wet=smoothstep(.40,.64,.59*low.r+.25*high.r+.16*high.g);
   vec2 wind=vec2(sin(42.*p.y+low.r*13.+ripple),cos(60.*p.x+high.r*6.-ripple));
   vec2 shift=((high.gb-.5)*.019+wind*.0014)*(1.2-.72*wet);
   vec2 uv=clamp(vUv.xy/vUv.w+shift,.002,.998);
   vec3 light=texture2D(tDiffuse,uv).rgb;
   light=.54*light+.23*(texture2D(tDiffuse,uv+vec2(0.,.005)).rgb+texture2D(tDiffuse,uv-vec2(0.,.005)).rgb);
   float grazing=smoothstep(1.,10.,length(cameraPosition.xz-p));
   float sheen=(.094+.55*wet)*(.48+.52*grazing)*(.53+.78*high.g+.16*high.b);
   gl_FragColor=vec4(light*vec3(1.09,.94,.86),ring*sheen*opacity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;
 }
 `), (enabled, height) => {
  mat.uniforms.onDeck.value = enabled, mirror.geometry = enabled ? track : street, enabled && (mirror.position.set(0, height + SKY.slab + 0.023, 0), mirror.rotation.set(-Math.PI / 2, 0, 0), mirror.scale.setScalar(1), mirror.visible = !0, mat.uniforms.opacity.value = 1);
 };
}
function standLights(T, arena) {
 const coords = [], fixtures = /* @__PURE__ */ new Set(); arena.traverse((o) => { o.material?.name === "Arena \xB7 east grandstand / sealed stair luminaires" && fixtures.add(o.material); });
 for (let i = -3; i <= 3; i++) coords.push(23.31, SKY.slab + 5.386, i * 4.85); const positions = new T.BufferGeometry(); positions.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
 const power = { value: 1 }, pixels = { value: 540 }, halos = new T.Points(positions, new T.ShaderMaterial({
  transparent: !0, depthWrite: !1, blending: T.AdditiveBlending, uniforms: { power, pixels },
    vertexShader: `uniform float pixels;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(pixels*projectionMatrix[1][1]*.73/max(gl_Position.w,.1),2.,200.);
   }`,
    fragmentShader: `uniform float power;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=length(uv);
    float halo=exp(-r*8.)*(1.-smoothstep(.32,.5,r));
    float core=exp(-length(uv*vec2(.62,1.8))*46.);
    gl_FragColor=vec4(vec3(1.,.43,.105)*halo*.4+vec3(3.2,1.86,.74)*core,power);
   }`
 })); let lastEm = -1; return halos.name = "Sky Field \xB7 under-canopy lamps", arena.add(halos), (evening, era, onRoof, height) => {
  const em = (evening ? 1.96 : 0.84) * (1 - era);
  if (em !== lastEm) { lastEm = em; for (const m of fixtures) m.emissiveIntensity = em; }
  halos.visible = evening && onRoof && era < 0.98, power.value = 1 - era, pixels.value = height;
 };
}
function reclaimStand(T, arena, sprig, flowers, petal, lite, reduce, dense = !lite) {
 let seed = 2126;
 const rnd = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296, n = lite ? 62 : 136, N = lite ? 90 : dense ? 515 : 285, H = SKY.slab, tree = new T.InstancedMesh(sprig, flowers, n), drift = new T.InstancedMesh(petal, new T.MeshBasicMaterial({ side: T.DoubleSide }), N), o = new T.Object3D(), c = new T.Color(), stems = [];
 for (let i = 0; i < n; i++) {
  const front = i % 4 === 0, ledge = i % 4 === 1, x = front ? 20.77 + rnd() * 6.8 : 20.41, z = front ? 20.01 : ledge ? 16 + rnd() * 3.6 : -14.8 + rnd() * 29.4, y = H + (front || ledge ? 3.83 : 6.12), w = (front || ledge ? 1.9 : 1.45) * (0.48 + 1.35 * rnd());
  o.position.set(x, y, z), o.rotation.set(rnd() * 0.98 - 0.49, front ? rnd() * 2 - 1 : -0.44 - rnd() * 2.55, (i % 5 === 0 ? 0.32 : -1.34) + rnd() * 1.5 - 0.75, "YXZ"), o.scale.set(w, w * 0.665, w), o.updateMatrix(), stems.push([o.position.clone(), o.quaternion.clone(), w]), tree.setColorAt(i, c.setScalar(0.58 + rnd() * 1.4));
 }
 const settledSeeds = [], movingSeeds = [], restSin = Math.sin(-1.57), restCos = Math.cos(-1.57);
 for (let i = 0; i < N; i++) {
  drift.setColorAt(i, c.set(["#ff899b", "#ffe1b6", "#ee6486", "#aa435f", "#ffb2ae"][i % 5]));
  const phase = rnd(), angle = rnd() * 6.28, speed = 0.04 + rnd() * 0.046, r = 0.017 + rnd() * 0.041, z = 8 + rnd() * 21, ca = Math.cos(angle), sa = Math.sin(angle);
  if (dense ? i % 3 === 0 : i % 5 < 3) {
   settledSeeds.push({ idx: i, x: 20.26 - phase * 13.2, y: H + 0.034, z: z + phase * 3.5, ca, sa, r });
  } else {
   movingSeeds.push({ idx: i, phase, angle, ca, sa, speed, r, z });
  }
 }
 tree.receiveShadow = !0, tree.frustumCulled = drift.frustumCulled = !1, arena.add(tree, drift); let previous = -1; return (on, t, era) => {
  const k = T.MathUtils.smoothstep(era, 0.1, 0.99); if (tree.visible = drift.visible = on && k > 0, !(!tree.visible || reduce && k === previous)) {
   const kChanged = k !== previous; previous = k, reduce && (t = 0); for (let i = 0; i < n; i++) {
    const [p, q, w] = stems[i];
    o.position.copy(p), o.quaternion.copy(q), o.rotateZ(0.034 * Math.sin(t * 1.64 + p.z * 0.65)), o.scale.set(k * w, k * w * 0.665, k * w), o.updateMatrix(), tree.setMatrixAt(i, o.matrix);
   }
   const arr = drift.instanceMatrix.array;
   if (kChanged) {
    for (let j = 0; j < settledSeeds.length; j++) {
     const s = settledSeeds[j], sc = s.r * k, m = s.idx * 16;
     arr[m] = s.ca * sc; arr[m + 1] = 0; arr[m + 2] = -s.sa * sc; arr[m + 3] = 0;
     arr[m + 4] = s.sa * restSin * sc; arr[m + 5] = restCos * sc; arr[m + 6] = s.ca * restSin * sc; arr[m + 7] = 0;
     arr[m + 8] = restCos * s.sa * sc; arr[m + 9] = -restSin * sc; arr[m + 10] = restCos * s.ca * sc; arr[m + 11] = 0;
     arr[m + 12] = s.x; arr[m + 13] = s.y; arr[m + 14] = s.z; arr[m + 15] = 1;
    }
   }
   for (let j = 0; j < movingSeeds.length; j++) {
    const s = movingSeeds[j], u = (s.phase + t * s.speed) % 1, a = t * 1.3 + s.angle, sc = s.r * k * Math.min(1, u * 8, (1 - u) * 13);
    const rx = a * 1.38, rz = a * 0.82, bSin = Math.sin(rx), aCos = Math.cos(rx), ca = s.ca, sa = s.sa, e = Math.cos(rz), f = Math.sin(rz);
    const ce = ca * e, cf = ca * f, de = sa * e, df = sa * f, m = s.idx * 16;
    arr[m] = (ce + df * bSin) * sc; arr[m + 1] = (aCos * f) * sc; arr[m + 2] = (cf * bSin - de) * sc; arr[m + 3] = 0;
    arr[m + 4] = (de * bSin - cf) * sc; arr[m + 5] = (aCos * e) * sc; arr[m + 6] = (df + ce * bSin) * sc; arr[m + 7] = 0;
    arr[m + 8] = (aCos * sa) * sc; arr[m + 9] = -bSin * sc; arr[m + 10] = (aCos * ca) * sc; arr[m + 11] = 0;
    arr[m + 12] = 20.26 - u * 13.2 + Math.sin(a) * 0.74; arr[m + 13] = H + 0.04 + (1 - u) * (5.2 + 0.8 * Math.cos(a)); arr[m + 14] = s.z + u * 3.5 + Math.sin(a * 0.67) * 1.55; arr[m + 15] = 1;
   }
   tree.instanceMatrix.needsUpdate = drift.instanceMatrix.needsUpdate = !0;
  }
 };
}
export { fitRain, footprint, reclaimStand, standLights };
