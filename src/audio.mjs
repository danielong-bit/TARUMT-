// Original procedural soundscape. No samples, fetches, worklets or external assets.
// Call start() inside a user gesture. mix(0) = campus; mix(1) = aftermath.
export function createAudio() {
  const page = globalThis.document;
  let ctx, out, noise, day, late, keys, tone, room, keysSpace;
  let rails,railBand,railPan,roofRain,roofFilter;
  let location={roof:0,bayu:0,train:0,lateral:0,surface:'asphalt'}, positionAt=-1;
  let started = false, muted = false, disposed = false, blend = 0, applied = -1;
  let clock = null, sleep = null, nextBar = 0, nextDrop = 0, nextBird = 0;
  let bar = 0, foot = 1, lastStep = -10;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const off = () => disposed || muted || page?.hidden;
  const gain = (to, amount = 1) => {
    const n = ctx.createGain();
    n.gain.value = amount;
    n.connect(to);
    return n;
  };
  const pan = (to, position) => {
    if (!ctx.createStereoPanner) return gain(to);
    const n = ctx.createStereoPanner();
    n.pan.value = position;
    n.connect(to);
    return n;
  };
  const filter = (to, type, freq, q = .7) => {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = freq;
    n.Q.value = q;
    n.connect(to);
    return n;
  };
  // A single low-cost white source is read at independent offsets for each texture.
  function hiss(to, when, length) {
    const n = ctx.createBufferSource();
    n.buffer = noise;
    n.loop = true;
    n.connect(to);
    n.start(when, rnd(0, noise.duration));
    if (length) n.stop(when + length);
  }
  function pulse(param, speed, depth) {
    const n = ctx.createOscillator();
    n.frequency.value = speed;
    n.connect(gain(param, depth));
    n.start();
  }
  function env(to, time, attack, duration, peak) {
    const n = gain(to, 0);
    n.gain.setValueAtTime(0, time);
    n.gain.linearRampToValueAtTime(peak, time + attack);
    n.gain.exponentialRampToValueAtTime(peak * .001, time + duration);
    n.gain.linearRampToValueAtTime(0, time + duration + .006);
    return n;
  }
  function ring(to, t, hz, amp, dur, attack, endHz = hz, glide = .05) {
    const n = ctx.createOscillator();
    n.frequency.setValueAtTime(hz, t);
    if (hz !== endHz) n.frequency.exponentialRampToValueAtTime(endHz, t + glide);
    n.connect(env(to, t, attack, dur, amp));
    n.start(t);
    n.stop(t + dur + .01);
  }
  function burst(to, t, hz, q, amount, duration, attack = .004) {
    const band = filter(env(to, t, attack, duration, amount), 'bandpass', hz, q);
    hiss(band, t, duration + .012);
  }
  // Low, uneven gusts, and two unsynchronised banks of distant insects in the trees.
  function air(to, pos, hz, q, level, cycle, drift, trill = 0) {
    const vol = gain(pan(to, pos), level);
    const band = filter(vol, 'bandpass', hz, q);
    pulse(vol.gain, cycle, level * .58);
    pulse(vol.gain, cycle * 2.17, level * .23);
    pulse(band.frequency, cycle * .72, drift);
    if (trill) {
      const gate = gain(band, 1);
      pulse(gate.gain, trill, .73);
      hiss(gate, ctx.currentTime);
    } else hiss(band, ctx.currentTime);
  }
  function build() {
    const rate = ctx.sampleRate;
    noise = ctx.createBuffer(1, rate * 4, rate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = rnd(-1, 1);
    out = gain(ctx.destination, 0);
    // Stereo reflections from a covered walkway. A short, filtered impulse avoids
    // rhythmic slap-back and lets the same piano phrase linger across the transition.
    const ir = ctx.createBuffer(2, Math.round(rate * 1.85), rate);
    for (let side = 0; side < 2; side++) {
      const d = ir.getChannelData(side);
      let v = 0;
      for (let i = Math.round(rate * .024); i < d.length; i++) {
        v = .66 * v + .34 * rnd(-1, 1);
        d[i] = v * Math.exp(-3.55 * i / rate) * .047 * Math.sqrt(48000 / rate);
      }
      d[Math.round(rate * (.038 + side * .011))] += .38;
      d[Math.round(rate * (.076 - side * .014))] -= .24;
    }
    room = ctx.createConvolver();
    room.normalize = false;
    room.buffer = ir;
    room.connect(out);
    day = gain(out, 0);
    late = gain(out, 0);
    late.connect(gain(room, .3));
    keys = gain(out, 1);
    keysSpace = gain(room, .32);
    tone = filter(keys, 'lowpass', 3100);
    tone.connect(keysSpace);
    air(day, -.5, 680, .71, .062, .073, 210);
    air(day, .6, 1250, .8, .027, .117, 325);
    air(day, -.66, 4560, 13, .018, .144, 155, 63);
    air(day, .52, 5380, 17, .016, .092, 210, 82);
    air(late, -.58, 265, 1.1, .104, .106, 102);
    air(late, .47, 560, 5.6, .061, .079, 85);
    air(late, .1, 154, 8.2, .102, .064, 27);
    rails = gain(day,0);
    railPan=pan(rails,0);
    railBand=filter(railPan,'lowpass',190,.74);
    const motor=filter(railBand,'highpass',30,.71);
    hiss(motor,ctx.currentTime);
    pulse(railBand.frequency,13.6,8);
    roofRain=gain(late,0);
    roofFilter=filter(roofRain,'bandpass',4190,1.26);
    hiss(roofFilter,ctx.currentTime);
    applyMix(true);
  }
  function applyMix(initial = false) {
    if (!ctx || !day || disposed || applied === blend) return;
    if (!initial) {
      if (applied < .35 && blend >= .35) nextDrop = Math.min(nextDrop, ctx.currentTime + .82);
      if (applied > .65 && blend <= .65) nextBird = Math.min(nextBird, ctx.currentTime + 1.65);
    }
    const x = applied = blend;
    const set = (p, v) => initial ? (p.value = v) : p.setTargetAtTime(v, ctx.currentTime, .105);
    set(day.gain, Math.cos(x * Math.PI / 2));
    set(late.gain, Math.sin(x * Math.PI / 2));
    set(tone.frequency, 3200 - x * 2060);
    set(keys.gain, 1 - x * .36);
    set(keysSpace.gain, .25 + .24 * x);
  }
  // Original 12-bar miniature: the upper voice returns an octave lower on the
  // second pass. Last note of each phrase rings through the next bass entrance.
  const score = [
    [38,57,64,66,69], [37,57,64,69,66], [35,54,62,64,66], [31,50,59,62,69],
    [40,55,62,66,64], [33,52,59,62,64], [38,54,61,64,69], [42,57,64,69,73],
    [35,57,62,66,71], [31,50,59,62,69], [33,52,59,64,62], [38,57,61,66,64]
  ];
  function piano(midi, t, velocity) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const a = velocity * rnd(.92, 1.05);
    const dest = pan(tone, Math.max(-.34, Math.min(.34, (midi - 55) / 60)));
    const tail = 4.8 - .045 * (midi - 38);
    // Slightly inharmonic strings, a softly beating unison, fast upper decay
    // and a separate felt transient, all generated rather than sampled.
    ring(dest, t, f, a, tail, .011);
    ring(dest, t + .001, f * 1.0017, a * .36, tail * .85, .019);
    ring(dest, t, f * 2.0009, a * .44, tail * .62, .007);
    ring(dest, t, f * 3.004, a * .175, tail * .39, .005);
    ring(dest, t, f * 4.009, a * .087, tail * .2, .003);
    burst(dest, t, 480 + f, .8, a * .56, .07);
  }
  function phrase(t) {
    const i = bar % score.length, alt = Math.floor(bar / score.length) % 2;
    const [bass, inner, mid, top, reply] = score[i];
    const beat = .932 + .032 * Math.sin(i * 1.81);
    piano(bass, t, .040);
    piano(inner, t + .043, .020);
    piano(mid, t + beat * (alt ? 1 : .54), .026);
    piano(top, t + beat * (i % 3 === 2 ? 1.48 : 1.98), .043);
    if (i % 4 !== 3) piano(reply - 12 * alt, t + beat * (i % 2 ? 3.4 : 3.04), .032);
    if (i === 3 || i === 10) piano(inner + 12, t + beat * 2.43, .021);
    bar++;
    return beat * 4;
  }
  function drop(t) {
    const dest = pan(late, rnd(-.86, .86)), hz = rnd(660, 1140);
    ring(dest, t, hz * .67, .032, .31, .003, hz, .033);
    ring(dest, t + .003, hz * 1.96, .011, .13, .002, hz * 2.3, .027);
    burst(dest, t + .016, 2000, 1.1, .026, .098);
  }
  function tick() {
    if (!ctx || off() || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (nextBar < now + .32) {
      // Never replay overdue events as a burst after a sleeping or throttled tab.
      nextBar = Math.max(nextBar, now + .045);
      nextBar += phrase(nextBar);
    }
    if (nextDrop < now + .2) {
      const t = Math.max(nextDrop, now + .04);
      if (blend > .02) {
        drop(t);
        if (Math.random() < .32) drop(t + rnd(.16, .42));
      }
      nextDrop = t + rnd(2.4, 6.8);
    }
    if (nextBird < now + .2) {
      const t = Math.max(nextBird, now + .04);
      if (blend < .94) {
        const perch = pan(day, rnd(-.9, .9));
        const pitch = rnd(1490, 2140);
        ring(perch, t, pitch, .009, .31, .044, pitch * 1.28, .115);
        ring(perch, t + .21, pitch * 1.14, .006, .23, .038, pitch * .89, .11);
      }
      nextBird = t + rnd(10, 21);
    }
  }
  function position(q) {
    if (!q) return;
    location=q;
    if(!ctx||!rails||ctx.state!=='running'||off()||ctx.currentTime<positionAt+.07)return;
    const at=positionAt=ctx.currentTime;
    rails.gain.setTargetAtTime(q.train*.24,at,.18);
    railPan.pan?.setTargetAtTime(q.lateral,at,.22);
    railBand.frequency.setTargetAtTime(137+232*q.train,at,.21);
    roofRain.gain.setTargetAtTime(q.roof*.098*(.44+.56*blend),at,.22);
  }
  function step(surface = 'concrete') {
    if (!ctx || off() || ctx.state !== 'running') return;
    const t = ctx.currentTime + .008;
    if (t - lastStep < .125) return;
    lastStep = t;
    const s = String(surface).toLowerCase();
    const soft = /grass|lawn|leaf|leaves|turf|field/.test(s);
    const loose = /dirt|gravel|soil|sand|earth|rubble|debris|mud/.test(s);
    const wet = /water|puddle|wet|pool|rain/.test(s);
    const wood = /wood|board|deck/.test(s);
    const tile = /tile|indoor|stair|hall|marble|corridor/.test(s);
    const roofed = s==='roofed-concrete';
    const road = /asphalt|road|tarmac/.test(s);
    const dest = pan(out, (foot *= -1) * .12);
    dest.connect(gain(room, (tile ? .24+location.bayu*.13 : roofed ? .125 : .058) + blend * .12));
    const pace = rnd(.92, 1.08);
    if (s === 'rubber-track') {
      // A short, damped shoe impact. Avoid the hard tile ping and long
      // arcade reflection; a lighter high band adds the trailing scuff.
      ring(dest, t, 98 * pace, .048, .154, .004, 51 * pace, .061);
      burst(dest, t, 446 * pace, .69, .177, .085);
      burst(dest, t + .043, 1610 * pace, .69, .046, .129, .015);
      return;
    }
    const hard = !soft && !loose && !wet;
    ring(dest, t, (wood ? 166 : 121) * pace, hard ? .065 : .043, .21, .006, 58 * pace, .095);
    burst(dest, t, (tile ? 880 : wood ? 460 : road ? 610 : 720) * pace, .69, hard ? .27 : .125, .128);
    burst(dest, t + .061, (soft ? 2350 : road ? 1440 : 1080) * pace, .73, soft ? .118 : .085, .188, .012);
    if (soft || loose) {
      for (let j = 0; j < 6; j++) {
        burst(dest, t + rnd(.004, .14), rnd(1300, 4570), soft ? .8 : 2, soft ? .046 : .088, rnd(.036, .096));
      }
    } else if (wet) {
      for (let j = 0; j < 4; j++) {
        const hz = rnd(370, 1200);
        ring(dest, t + rnd(0, .128), hz, .015, .094, .003, hz * 1.62, .048);
      }
      burst(dest, t + .032, 2200, .8, .16, .23, .024);
    } else if (tile || wood) {
      ring(dest, t + .009, (wood ? 243 : 812) * pace, .017, .15, .002);
    }
  }
  async function sync() {
    if (!ctx || disposed) return false;
    clearTimeout(sleep);
    const c = ctx, now = c.currentTime, level = out.gain;
    if (clock != null && !off() && c.state === 'running') return true;
    level.cancelScheduledValues(now);
    if (off()) {
      level.setTargetAtTime(0, now, .012);
      clearInterval(clock);
      clock = null;
      sleep = setTimeout(() => {
        if (!disposed && off() && c.state === 'running') {
          c.suspend().then(() => { if (!off()) void sync(); }).catch(() => {});
        }
      }, 110);
      return false;
    }
    try {
      if (c.state !== 'running') await c.resume();
      if (off() || c.state !== 'running') return false;
      level.setTargetAtTime(1.8, c.currentTime, .051);
      if (clock == null) clock = setInterval(tick, 145);
      tick();
      return true;
    } catch { return false; } // A later user gesture may re-unlock audio.
  }
  function visibility() { void sync(); }
  async function start() {
    if (disposed) return false;
    if (!started) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return false;
      try {
        ctx = new Audio();
        build();
        nextDrop = ctx.currentTime + 1.9;
        nextBird = ctx.currentTime + 3.6;
        page?.addEventListener('visibilitychange', visibility);
        started = true;
      } catch {
        if (ctx) ctx.close().catch(() => {});
        ctx = null; applied = -1;
        return false;
      }
    }
    return sync();
  }
  function mix(x) {
    if (!Number.isFinite(x)) return;
    blend = Math.max(0, Math.min(1, x));
    applyMix();
  }
  function mute(on) {
    muted = Boolean(on);
    if (started) void sync();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    clearInterval(clock);
    clearTimeout(sleep);
    page?.removeEventListener('visibilitychange', visibility);
    if (!ctx) return;
    const c = ctx;
    out.gain.setTargetAtTime(0, c.currentTime, .006);
    setTimeout(() => { c.close().catch(() => {}); }, 56);
    ctx = out = noise = day = late = keys = tone = room = keysSpace = null;
  }
  return {start, mix, step, position, mute, dispose};
}
