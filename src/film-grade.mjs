import { clamp01 } from "./math-util.mjs";

/**
 * Computes continuous, snap-free cinematic film grading parameters so switching
 * between weather, time-of-day, and era presets in tour or walking mode never
 * drops the film look on frame 1 or gets washed out by rain/mist.
 */
export function computeFilmGrade({ filterOn = true, glow = false, wx = null, tourAfterglow = 0 } = {}) {
 if (!filterOn) {
  return { strength: 0, warmth: 0, night: 0, shafts: 0, clarity: 0 };
 }
 if (glow || !wx) {
  return { strength: 1, warmth: 1, night: 0, shafts: 1, clarity: 0 };
 }
 const dusk = clamp01(wx.dusk ?? 0);
 const night = clamp01(wx.night ?? 0);
 const cloud = clamp01(wx.cloud ?? 0);
 const rain = clamp01(wx.rain ?? 0);
 const mist = clamp01(wx.mist ?? 0);
 const afterglow = clamp01(tourAfterglow ?? wx.afterglow ?? 0);

 // Keep full cinematic grade active across every weather & time preset.
 const dayWeight = clamp01(1 - dusk - night);
 const warmth = clamp01(Math.max(afterglow, dusk * 0.96 + dayWeight * (0.58 - cloud * 0.14) + night * 0.22));
 const skyOpen = clamp01(1 - cloud * 0.48 - rain * 0.28);
 const shafts = clamp01(Math.max(afterglow, (0.34 * dayWeight + 0.88 * dusk) * skyOpen * (1 - night)));
 // Gentle contrast/clarity compensation during rain & mist so the grade cuts through haze cleanly.
 const clarity = clamp01(mist * 0.65 + rain * 0.55);

 return { strength: 1, warmth, night, shafts, clarity };
}

/**
 * Quantizes reflection lighting state into coarse steps so smooth weather/era
 * transitions do not invalidate the planar water mirror cache on every frame.
 */
export function quantizeReflectionLight(evening, tourNight, tourCloudCover) {
 return Math.round(((evening || 0) + (tourNight || 0) * 2 + (tourCloudCover || 0) * 3) * 4) / 4;
}
