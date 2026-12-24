import { reclaimStand } from "./last-light.mjs";
import branch from "./assets/tabebuia.webp";
import { gatePoint } from "./gate-alignment.mjs";
const eveningSky = `
if(evening>0.5){
 vec3 originalSky=c;
 vec2 uv=d.xz/(.175+y)*2.46+vec2(clock*.002,0.);
 // Distort the broad cloud banks with a finer moving layer and
 // sample density toward the sun for a warm, broken silver lining.
 vec2 detail=uv*7.5+vec2(.004*clock,0.);
 float curl=n(detail)*.5+n(detail*2.27)*.26+n(detail*5.1)*.16+n(detail*11.1)*.08;
 uv+=vec2(.29,.19)*(curl-.5);
 float f=0.,amp=.52;
 for(int i=0;i<6;i++){
   f+=amp*n(uv);uv=mat2(1.74,1.16,-1.16,1.74)*uv+3.23;amp*=.49;
 }
 f+=.14*(curl-.5);
 float haze=pow(s,6.), core=pow(s,85.);
 float puff=smoothstep(.42,.59,f)*smoothstep(.005,.13,y);
 float edge=exp(-18.*abs(f-.51));
 float filaments=smoothstep(.47,.77,curl)*smoothstep(.35,.56,f)*(1.-smoothstep(.61,.79,f));
 vec3 air=mix(vec3(.42,.315,.41),vec3(.028,.143,.32),smoothstep(.0,.8,y));
 air+=vec3(.84,.255,.012)*haze*(1.-smoothstep(.07,.51,y));
 vec3 shade=mix(vec3(.067,.104,.184),vec3(.24,.125,.105),haze);
 vec3 cloudColor=shade+vec3(2.15,.74,.11)*(edge*.82+.054+filaments*.49)*haze+vec3(.17,.125,.115)*edge;
 c=mix(air,cloudColor,puff)+vec3(1.68,.59,.089)*core*(1.-.82*puff);
 c+=vec3(6.,3.2,1.3)*(smoothstep(.99989,.99996,s)+.16*pow(s,700.))*(1.-.91*puff);
 vec3 moon=normalize(vec3(-.11,.54,-1.));
 float r=distance(d,moon);
 c+=vec3(.64,.76,1.)*((1.-smoothstep(.034,.035,r))*smoothstep(.033,.037,distance(d,normalize(moon+vec3(-.014,.012,0.))))+.12*exp(-24.*r))*(1.-puff);
 c=mix(c,originalSky*vec3(.71,.54,.56),detailed*.32);
 c*=mix(vec3(1.),vec3(.52,.59,.84),dusk);
 c=mix(c,high,.38*(1.-smoothstep(-.09,.02,d.y)));
}
`;
// Native quality animates two of every three petals. Adaptive and lite
// keep the same 60% at rest as the reduced-density scene.
function restingPetal(i, dense) {
 if (i % 3 === 0) return true;
 return !dense && i % 5 < 2;
}
function floweringGate(T, scene, crowns, grade, lite, reduce, arena, preloadedBranch = null, dense = !lite) {
 let seed = 41432; const rnd = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296, map = preloadedBranch ? (() => { const tx = new T.Texture(preloadedBranch); tx.needsUpdate = !0; return tx; })() : new T.TextureLoader().load(branch); map.colorSpace = T.SRGBColorSpace;
 const sprig = new T.PlaneGeometry(1, 1).translate(0.48, 0.48, 0), flowers = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.39, emissiveMap: map, emissive: 10050163 }), tips = crowns.filter((a) => !a[0]), copies = lite ? 3 : 7, canopy = new T.InstancedMesh(sprig, flowers, tips.length * copies), o = new T.Object3D(), color = new T.Color();
 let j = 0; for (const [, x, y, z, k] of tips) for (let i = 0; i < copies; i++) {
  const w = (1.55 + rnd() * 2.12) * k;
  o.position.set(x, y, z), o.rotation.set(rnd() - 0.5, rnd() * 6.28, -0.48 - rnd() * 0.95, "YXZ"), o.scale.set(w, w * 0.665, 1), o.updateMatrix(), canopy.setMatrixAt(j, o.matrix), canopy.setColorAt(j++, color.setScalar(0.65 + rnd() * 1.4));
 }
 canopy.receiveShadow = canopy.castShadow = !0, scene.add(canopy); const petal = new T.CircleGeometry(1, 8), pos = petal.attributes.position;
 for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setXYZ(i, x * (0.58 + 0.23 * y), y, 0.37 * x * x + 0.19 * y * y); }
 const count = lite ? 195 : dense ? 1250 : 690, swarmMat = new T.MeshBasicMaterial({ side: T.DoubleSide }), swarm = new T.InstancedMesh(petal, swarmMat, count), moving = [];
 for (let i = 0; i < count; i++) {
  const [x, z] = gatePoint(-36 + 34 * rnd(), 56 + 19 * rnd());
  swarm.setColorAt(i, color.set(["#ff95a7", "#ffd4be", "#d64f72", "#963959", "#ffb2ae"][i % 5]));
  const h = grade(x, z) + 0.055, a = rnd() * 6.28, b = rnd(), size = 0.021 + 0.045 * rnd(), speed = 0.047 + 0.051 * rnd();
  if (restingPetal(i, dense)) {
   o.position.set(x, h, z), o.rotation.set(-1.56, a, 0, "YXZ"), o.scale.setScalar(size), o.updateMatrix(), swarm.setMatrixAt(i, o.matrix);
  } else {
   moving.push({ idx: i, x, z, h, a, ca: Math.cos(a), sa: Math.sin(a), b, size, speed });
  }
 }
 swarm.instanceMatrix.needsUpdate = !0, scene.add(swarm), swarm.frustumCulled = !1; const roofTick = reclaimStand(T, arena, sprig, flowers, petal, lite, reduce, dense); let frozen = !1, lastEm = -1, lastTr = -1, lastTg = -1, lastTb = -1; return (on, t, p, era, mood = null) => {
  const night = mood?.night ?? 0, dusk = mood?.dusk ?? 1, rain = mood?.rain ?? 0;
  const dayMix = Math.max(0, 1 - dusk - night);
  const em = (0.84 * dusk + 0.44 * dayMix + 0.22 * night) + (0.62 * (1 - 0.65 * night)) * era;
  if (em !== lastEm) { lastEm = em; flowers.emissiveIntensity = em; }
  const petalTone = 1 - 0.54 * night - 0.12 * rain, tg = petalTone * (1 - 0.06 * night), tb = petalTone * (1 + 0.14 * night);
  if (petalTone !== lastTr || tg !== lastTg || tb !== lastTb) { lastTr = petalTone; lastTg = tg; lastTb = tb; swarmMat.color.setRGB(petalTone, tg, tb); }
  roofTick(on && p.y > 14 && Math.hypot(p.x, p.z) < 80, t, era), canopy.visible = swarm.visible = on && Math.hypot(p.x + 19, p.z - 63) < 83;
  if (!(!on || !swarm.visible) && !(reduce && frozen)) {
   reduce && (t = 0), frozen = !0;
   const windScale = 1 + rain * 1.15, driftX = 4 + rain * 3.5, windRate = 1.34 + rain * 1.4, arr = swarm.instanceMatrix.array;
   for (let j = 0; j < moving.length; j++) {
    const m = moving[j], u = (m.b + t * m.speed * windScale) % 1, wind = t * windRate + m.a, r = m.size * Math.min(1, u * 9, (1 - u) * 15);
    const rx = wind * 2, rz = wind, bSin = Math.sin(rx), aCos = Math.cos(rx), c = m.ca, d = m.sa, e = Math.cos(rz), f = Math.sin(rz);
    const ce = c * e, cf = c * f, de = d * e, df = d * f, k = m.idx * 16;
    arr[k] = (ce + df * bSin) * r; arr[k + 1] = (aCos * f) * r; arr[k + 2] = (cf * bSin - de) * r; arr[k + 3] = 0;
    arr[k + 4] = (de * bSin - cf) * r; arr[k + 5] = (aCos * e) * r; arr[k + 6] = (df + ce * bSin) * r; arr[k + 7] = 0;
    arr[k + 8] = (aCos * d) * r; arr[k + 9] = -bSin * r; arr[k + 10] = (aCos * c) * r; arr[k + 11] = 0;
    arr[k + 12] = m.x + driftX * u + Math.sin(wind); arr[k + 13] = m.h + 8 * (1 - u) + 0.23 * Math.sin(wind * 2) * (1 - u); arr[k + 14] = m.z + Math.cos(wind * 0.8); arr[k + 15] = 1;
   }
   swarm.instanceMatrix.needsUpdate = !0;
  }
 };
}
export { eveningSky, floweringGate };
