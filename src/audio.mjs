function createAudio() {
 const page = globalThis.document;
 let ctx, out, noise, day, late, keys, tone, room, keysSpace, rails, railBand, railPan, roofRain, roofFilter, location = { roof: 0, bayu: 0, train: 0, lateral: 0, surface: "asphalt" }, positionAt = -1, started = !1, muted = !1, disposed = !1, blend = 0, applied = -1, clock = null, sleep = null, nextBar = 0, nextDrop = 0, nextBird = 0, bar = 0, foot = 1, lastStep = -10;
 const rnd = (a, b) => a + Math.random() * (b - a), off = () => disposed || muted || page?.hidden, gain = (to, amount = 1) => {
  const n = ctx.createGain(); return n.gain.value = amount, n.connect(to), n;
 }, pan = (to, position2) => {
  if (!ctx.createStereoPanner) return gain(to); const n = ctx.createStereoPanner(); return n.pan.value = position2, n.connect(to), n;
 }, filter = (to, type, freq, q = 0.7) => {
  const n = ctx.createBiquadFilter(); return n.type = type, n.frequency.value = freq, n.Q.value = q, n.connect(to), n;
 };
 function hiss(to, when, length) { const n = ctx.createBufferSource(); n.buffer = noise, n.loop = !0, n.connect(to), n.start(when, rnd(0, noise.duration)), length && n.stop(when + length); }
 function pulse(param, speed, depth) { const n = ctx.createOscillator(); n.frequency.value = speed, n.connect(gain(param, depth)), n.start(); }
 function env(to, time, attack, duration, peak) {
  const n = gain(to, 0);
  return n.gain.setValueAtTime(0, time), n.gain.linearRampToValueAtTime(peak, time + attack), n.gain.exponentialRampToValueAtTime(peak * 1e-3, time + duration), n.gain.linearRampToValueAtTime(0, time + duration + 6e-3), n;
 }
 function ring(to, t, hz, amp, dur, attack, endHz = hz, glide = 0.05) {
  const n = ctx.createOscillator();
  n.frequency.setValueAtTime(hz, t), hz !== endHz && n.frequency.exponentialRampToValueAtTime(endHz, t + glide), n.connect(env(to, t, attack, dur, amp)), n.start(t), n.stop(t + dur + 0.01);
 }
 function burst(to, t, hz, q, amount, duration, attack = 4e-3) { const band = filter(env(to, t, attack, duration, amount), "bandpass", hz, q); hiss(band, t, duration + 0.012); }
 function air(to, pos, hz, q, level, cycle, drift, trill = 0) {
  const vol = gain(pan(to, pos), level), band = filter(vol, "bandpass", hz, q);
  if (pulse(vol.gain, cycle, level * 0.58), pulse(vol.gain, cycle * 2.17, level * 0.23), pulse(band.frequency, cycle * 0.72, drift), trill) {
   const gate = gain(band, 1); pulse(gate.gain, trill, 0.73), hiss(gate, ctx.currentTime);
  } else hiss(band, ctx.currentTime);
 }
 function build() {
  const rate = ctx.sampleRate;
  let lcg = 0x51a7c3d1;
  const fastRnd = () => ((lcg = (Math.imul(lcg, 1664525) + 1013904223) >>> 0) * 4.656612875245797e-10 - 1);
  noise = ctx.createBuffer(1, rate * 4, rate); const samples = noise.getChannelData(0); for (let i = 0; i < samples.length; i++) samples[i] = fastRnd();
  out = gain(ctx.destination, 0); const ir = ctx.createBuffer(2, Math.round(rate * 1.85), rate), startI = Math.round(rate * 0.024), scale = 0.047 * Math.sqrt(48e3 / rate), decay = Math.exp(-3.55 / rate), env0 = Math.exp(-3.55 * startI / rate) * scale; for (let side = 0; side < 2; side++) {
   const d = ir.getChannelData(side); let v = 0, ev = env0; for (let i = startI; i < d.length; i++)
    v = 0.66 * v + 0.34 * fastRnd(), d[i] = v * ev, ev *= decay;
   d[Math.round(rate * (0.038 + side * 0.011))] += 0.38, d[Math.round(rate * (0.076 - side * 0.014))] -= 0.24;
  }
  room = ctx.createConvolver(), room.normalize = !1, room.buffer = ir, room.connect(out), day = gain(out, 0), late = gain(out, 0), late.connect(gain(room, 0.3)), keys = gain(out, 1), keysSpace = gain(room, 0.32), tone = filter(keys, "lowpass", 3100), tone.connect(keysSpace), air(day, -0.5, 680, 0.71, 0.062, 0.073, 210), air(day, 0.6, 1250, 0.8, 0.027, 0.117, 325), air(day, -0.66, 4560, 13, 0.018, 0.144, 155, 63), air(day, 0.52, 5380, 17, 0.016, 0.092, 210, 82), air(late, -0.58, 265, 1.1, 0.104, 0.106, 102), air(late, 0.47, 560, 5.6, 0.061, 0.079, 85), air(late, 0.1, 154, 8.2, 0.102, 0.064, 27), rails = gain(day, 0), railPan = pan(rails, 0), railBand = filter(railPan, "lowpass", 190, 0.74);
  const motor = filter(railBand, "highpass", 30, 0.71);
  hiss(motor, ctx.currentTime), pulse(railBand.frequency, 13.6, 8), roofRain = gain(late, 0), roofFilter = filter(roofRain, "bandpass", 4190, 1.26), hiss(roofFilter, ctx.currentTime), applyMix(!0);
 }
 function applyMix(initial = !1) {
  if (!ctx || !day || disposed || applied === blend) return;
  initial || (applied < 0.35 && blend >= 0.35 && (nextDrop = Math.min(nextDrop, ctx.currentTime + 0.82)), applied > 0.65 && blend <= 0.65 && (nextBird = Math.min(nextBird, ctx.currentTime + 1.65)));
  const x = applied = blend, set = (p, v) => initial ? p.value = v : p.setTargetAtTime(v, ctx.currentTime, 0.105);
  set(day.gain, Math.cos(x * Math.PI / 2)), set(late.gain, Math.sin(x * Math.PI / 2)), set(tone.frequency, 3200 - x * 2060), set(keys.gain, 1 - x * 0.36), set(keysSpace.gain, 0.25 + 0.24 * x);
 }
 const score = [
  [38, 57, 64, 66, 69], [37, 57, 64, 69, 66], [35, 54, 62, 64, 66], [31, 50, 59, 62, 69], [40, 55, 62, 66, 64], [33, 52, 59, 62, 64], [38, 54, 61, 64, 69], [42, 57, 64, 69, 73], [35, 57, 62, 66, 71],
  [31, 50, 59, 62, 69], [33, 52, 59, 64, 62], [38, 57, 61, 66, 64]
 ];
 function piano(midi, t, velocity) {
  const f = 440 * 2 ** ((midi - 69) / 12), a = velocity * rnd(0.92, 1.05), dest = pan(tone, Math.max(-0.34, Math.min(0.34, (midi - 55) / 60))), tail = 4.8 - 0.045 * (midi - 38);
  ring(dest, t, f, a, tail, 0.011), ring(dest, t + 1e-3, f * 1.0017, a * 0.36, tail * 0.85, 0.019), ring(dest, t, f * 2.0009, a * 0.44, tail * 0.62, 7e-3), ring(dest, t, f * 3.004, a * 0.175, tail * 0.39, 5e-3), ring(dest, t, f * 4.009, a * 0.087, tail * 0.2, 3e-3), burst(dest, t, 480 + f, 0.8, a * 0.56, 0.07);
 }
 function phrase(t) {
  const i = bar % score.length, alt = Math.floor(bar / score.length) % 2, [bass, inner, mid, top, reply] = score[i], beat = 0.932 + 0.032 * Math.sin(i * 1.81);
  return piano(bass, t, 0.04), piano(inner, t + 0.043, 0.02), piano(mid, t + beat * (alt ? 1 : 0.54), 0.026), piano(top, t + beat * (i % 3 === 2 ? 1.48 : 1.98), 0.043), i % 4 !== 3 && piano(reply - 12 * alt, t + beat * (i % 2 ? 3.4 : 3.04), 0.032), (i === 3 || i === 10) && piano(inner + 12, t + beat * 2.43, 0.021), bar++, beat * 4;
 }
 function drop(t) {
  const dest = pan(late, rnd(-0.86, 0.86)), hz = rnd(660, 1140);
  ring(dest, t, hz * 0.67, 0.032, 0.31, 3e-3, hz, 0.033), ring(dest, t + 3e-3, hz * 1.96, 0.011, 0.13, 2e-3, hz * 2.3, 0.027), burst(dest, t + 0.016, 2e3, 1.1, 0.026, 0.098);
 }
 function tick() {
  if (!ctx || off() || ctx.state !== "running") return; const now = ctx.currentTime;
  if (nextBar < now + 0.32 && (nextBar = Math.max(nextBar, now + 0.045), nextBar += phrase(nextBar)), nextDrop < now + 0.2) {
   const t = Math.max(nextDrop, now + 0.04); blend > 0.02 && (drop(t), Math.random() < 0.32 && drop(t + rnd(0.16, 0.42))), nextDrop = t + rnd(2.4, 6.8);
  }
  if (nextBird < now + 0.2) {
   const t = Math.max(nextBird, now + 0.04); if (blend < 0.94) {
    const perch = pan(day, rnd(-0.9, 0.9)), pitch = rnd(1490, 2140);
    ring(perch, t, pitch, 9e-3, 0.31, 0.044, pitch * 1.28, 0.115), ring(perch, t + 0.21, pitch * 1.14, 6e-3, 0.23, 0.038, pitch * 0.89, 0.11);
   }
   nextBird = t + rnd(10, 21);
  }
 }
 function position(q) {
  if (!q || (location = q, !ctx || !rails || ctx.state !== "running" || off() || ctx.currentTime < positionAt + 0.07)) return; const at = positionAt = ctx.currentTime;
  rails.gain.setTargetAtTime(q.train * 0.24, at, 0.18), railPan.pan?.setTargetAtTime(q.lateral, at, 0.22), railBand.frequency.setTargetAtTime(137 + 232 * q.train, at, 0.21), roofRain.gain.setTargetAtTime(q.roof * 0.098 * (0.44 + 0.56 * blend), at, 0.22);
 }
 function step(surface = "concrete") {
  if (!ctx || off() || ctx.state !== "running") return; const t = ctx.currentTime + 8e-3; if (t - lastStep < 0.125) return; lastStep = t;
  const s = String(surface).toLowerCase(), soft = /grass|lawn|leaf|leaves|turf|field/.test(s), loose = /dirt|gravel|soil|sand|earth|rubble|debris|mud/.test(s), wet = /water|puddle|wet|pool|rain/.test(s), wood = /wood|board|deck/.test(s), tile = /tile|indoor|stair|hall|marble|corridor/.test(s), roofed = s === "roofed-concrete", road = /asphalt|road|tarmac/.test(s), dest = pan(out, (foot *= -1) * 0.12);
  dest.connect(gain(room, (tile ? 0.24 + location.bayu * 0.13 : roofed ? 0.125 : 0.058) + blend * 0.12)); const pace = rnd(0.92, 1.08); if (s === "rubber-track") {
   ring(dest, t, 98 * pace, 0.048, 0.154, 4e-3, 51 * pace, 0.061), burst(dest, t, 446 * pace, 0.69, 0.177, 0.085), burst(dest, t + 0.043, 1610 * pace, 0.69, 0.046, 0.129, 0.015); return;
  }
  const hard = !soft && !loose && !wet;
  if (ring(dest, t, (wood ? 166 : 121) * pace, hard ? 0.065 : 0.043, 0.21, 6e-3, 58 * pace, 0.095), burst(dest, t, (tile ? 880 : wood ? 460 : road ? 610 : 720) * pace, 0.69, hard ? 0.27 : 0.125, 0.128), burst(dest, t + 0.061, (soft ? 2350 : road ? 1440 : 1080) * pace, 0.73, soft ? 0.118 : 0.085, 0.188, 0.012), soft || loose)
   for (let j = 0; j < 6; j++)
    burst(dest, t + rnd(4e-3, 0.14), rnd(1300, 4570), soft ? 0.8 : 2, soft ? 0.046 : 0.088, rnd(0.036, 0.096));
  else if (wet) {
   for (let j = 0; j < 4; j++) { const hz = rnd(370, 1200); ring(dest, t + rnd(0, 0.128), hz, 0.015, 0.094, 3e-3, hz * 1.62, 0.048); }
   burst(dest, t + 0.032, 2200, 0.8, 0.16, 0.23, 0.024);
  } else (tile || wood) && ring(dest, t + 9e-3, (wood ? 243 : 812) * pace, 0.017, 0.15, 2e-3);
 }
 async function sync() {
  if (!ctx || disposed) return !1; clearTimeout(sleep); const c = ctx, now = c.currentTime, level = out.gain; if (clock != null && !off() && c.state === "running") return !0;
  if (level.cancelScheduledValues(now), off())
   return level.setTargetAtTime(0, now, 0.012), clearInterval(clock), clock = null, sleep = setTimeout(() => {
    !disposed && off() && c.state === "running" && c.suspend().then(() => { off() || sync(); }).catch(() => { });
   }, 110), !1;
  try {
   return c.state !== "running" && await c.resume(), off() || c.state !== "running" ? !1 : (level.setTargetAtTime(1.8, c.currentTime, 0.051), clock == null && (clock = setInterval(tick, 145)), tick(), !0);
  } catch {
   return !1;
  }
 }
 function visibility() { sync(); }
 async function start() {
  if (disposed) return !1; if (!started) {
   const Audio = globalThis.AudioContext || globalThis.webkitAudioContext; if (!Audio) return !1; try {
    ctx = new Audio(), build(), nextDrop = ctx.currentTime + 1.9, nextBird = ctx.currentTime + 3.6, page?.addEventListener("visibilitychange", visibility), started = !0;
   } catch {
    return ctx && ctx.close().catch(() => { }), ctx = null, applied = -1, !1;
   }
  }
  return sync();
 }
 function mix(x) { Number.isFinite(x) && (blend = Math.max(0, Math.min(1, x)), applyMix()); }
 // Map opens before pause fades ambient audio. One short, quiet instrument
 // cue uses the current context, obeys Sound off and finishes before suspend.
 function mapCue() {
  if(!ctx||ctx.state!=="running"||off())return false;
  const t=ctx.currentTime+.003;ring(ctx.destination,t,523.25,.019,.072,.009);ring(ctx.destination,t+.027,659.25,.014,.068,.009);return true;
 }
 function mute(on) { muted = !!on, started && sync(); }
 function dispose() {
  if (disposed || (disposed = !0, clearInterval(clock), clearTimeout(sleep), page?.removeEventListener("visibilitychange", visibility), !ctx)) return; const c = ctx;
  out.gain.setTargetAtTime(0, c.currentTime, 6e-3), setTimeout(() => { c.close().catch(() => { }); }, 56), ctx = out = noise = day = late = keys = tone = room = keysSpace = null;
 }
 return { start, mix, step, position, mute, mapCue, dispose };
}
export { createAudio };
