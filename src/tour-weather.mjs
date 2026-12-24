const TOUR_WEATHER = Object.freeze({
 clear: Object.freeze({ cloud: 0, wet: 0, rain: 0, mist: 0, label: "\u6674\u6717" }), cloudy: Object.freeze({ cloud: 0.92, wet: 0, rain: 0, mist: 0, label: "\u591A\u4E91" }),
 wet: Object.freeze({ cloud: 0.4, wet: 1, rain: 0, mist: 0.15, label: "\u96E8\u540E" }), rain: Object.freeze({ cloud: 1, wet: 1, rain: 1, mist: 0.44, label: "\u5B63\u5019\u96E8" }),
 mist: Object.freeze({ cloud: 0.5, wet: 0.28, rain: 0, mist: 1, label: "\u8584\u96FE" })
}), TOUR_TIME = Object.freeze({ day: "\u767D\u5929", dusk: "\u9EC4\u660F", night: "\u5165\u591C" }), TOUR_SPEEDS = Object.freeze([0.75, 1, 1.25]);
function createTourWeather() {
 const target = { weather: "clear", period: "day", speed: 1 }, mix = { cloud: 0, wet: 0, rain: 0, mist: 0, dusk: 0, night: 0, speed: 1, afterglow: 0 }; return {
  target, mix,
  select(key, value) {
   if (key === "weather" && Object.hasOwn(TOUR_WEATHER, value) || key === "period" && Object.hasOwn(TOUR_TIME, value))
    return target[key] = value, !0;
   if (key === "speed" && (typeof value == "number" || typeof value == "string" && value.trim() !== "")) { const n = Number(value); if (TOUR_SPEEDS.includes(n)) return target.speed = n, !0; }
   return !1;
  },
  step(dt, reduced = !1) {
   if (!Number.isFinite(dt) || dt <= 0) return mix;
   const amt = reduced ? 1 : -Math.expm1(-2.8 * Math.min(dt, 0.1)), weather = TOUR_WEATHER[target.weather], ease = (n, b) => Math.abs(b - n) < 1e-4 ? b : n + (b - n) * amt;
   for (const k of ["cloud", "wet", "rain", "mist"]) mix[k] = ease(mix[k], weather[k]);
   return mix.dusk = ease(mix.dusk, +(target.period === "dusk")), mix.night = ease(mix.night, +(target.period === "night")), mix.speed = ease(mix.speed, target.speed), mix.afterglow = ease(mix.afterglow, +(target.weather === "wet" && target.period === "dusk")), mix;
  }
 };
}
function installTourRain(T, scene, lite) {
 let seed = 2387;
 const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296, count = lite ? 140 : 310, positions = new Float32Array(count * 6), seeds = Array.from({ length: count }, () => [random() * 34 - 17, random() * 15, random() * 34 - 17]), geo = new T.BufferGeometry();
 geo.setAttribute("position", new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage));
 const mat = new T.LineBasicMaterial({ color: 13360359, transparent: !0, opacity: 0, depthWrite: !1 }), lines = new T.LineSegments(geo, mat);
 return lines.visible = !1, lines.frustumCulled = !1, scene.add(lines), (amount, t, p, enabled) => {
  if (lines.visible = enabled && amount > 0.025, !lines.visible) return; const at = geo.attributes.position; for (let i = 0; i < count; i++) {
   const [x, y, z] = seeds[i], k = i * 2, fall = ((y - t * 19) % 15 + 15) % 15;
   at.setXYZ(k, p.x + x - 0.18 * fall, p.y + fall - 4, p.z + z), at.setXYZ(k + 1, p.x + x - 0.18 * fall + 0.1, p.y + fall - 4.56, p.z + z - 0.015);
  }
  at.needsUpdate = !0, mat.opacity = 0.23 * amount;
 };
}
function installTourSky(material) {
 material.fragmentShader = ("uniform float tourCloudCover,tourNight; " + material.fragmentShader).replace("smoothstep(.49,.74,m)", "smoothstep(.49-.19*tourCloudCover,.74-.14*tourCloudCover,m)").replace("cloud*.76", "cloud*.76*(1.-tourNight*.84)").replace("pow(s,27.)*(.19+dusk*.16)", "pow(s,27.)*(.19+dusk*.16)*(1.-tourNight)*(1.-tourCloudCover*.78)").replace("smoothstep(.9990,.99955,s);", "smoothstep(.9990,.99955,s)*(1.-tourNight)*(1.-tourCloudCover*.94);");
}
function tourAfterglowWeight(mix) { return mix?.afterglow ?? 0; }
function blendTourAfterglowShader(original) { return original.replace("if(evening>0.5)", "if(evening>0.001)").replace(/}\s*$/, "c=mix(originalSky,c,evening); }");
}
export { TOUR_SPEEDS, TOUR_TIME, TOUR_WEATHER, blendTourAfterglowShader, createTourWeather, installTourRain, installTourSky, tourAfterglowWeight };

// The default flight inherits the player's L setting. Prime the mix on the
// first frame so the tour never flashes the old clear / midday preset.
export function matchEntryLight(weather,evening){
 weather.select('weather',evening?'wet':'clear');
 weather.select('period',evening?'dusk':'day');
 weather.step(1/60,true);
}
export function flightLighting(evening,mix){
 // A fully settled wet dusk is the walking renderer, including the roof,
 // film shafts and wet patches. Other presets retain their own transitions.
 const weight=tourAfterglowWeight(mix);
 if(!mix||weight===1)return {glow:mix?true:evening,wx:null,tourAfterglow:0};
 if(weight===0&&!mix.cloud&&!mix.night&&!mix.dusk&&!mix.wet&&!mix.rain&&!mix.mist)return {glow:false,wx:null,tourAfterglow:0};
 return {glow:false,wx:mix,tourAfterglow:weight};
}

// The live controls change the walking preset while touring. Take an
// independent snapshot before launch so Default restores the entry, not
// whichever preset the last weather button happened to select.
export function captureFlightEntry(environment,evening){
 const fallback={hour:evening?18.75:14,weather:evening?'wet':'clear',sync:false};
 if(!environment||!Number.isFinite(environment.hour)||environment.hour<0||environment.hour>=24||!Object.hasOwn(TOUR_WEATHER,environment.weather))return Object.freeze(fallback);
 return Object.freeze({hour:environment.hour,weather:environment.weather,sync:!!environment.sync});
}
