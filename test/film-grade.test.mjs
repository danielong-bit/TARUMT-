import test from "node:test";
import assert from "node:assert/strict";
import { computeFilmGrade, quantizeReflectionLight } from "../src/film-grade.mjs";
import { createTourWeather, flightLighting, matchEntryLight } from "../src/tour-weather.mjs";

test("cinematic filter stays continuously active (strength=1) across every weather and period transition", () => {
 const weather = createTourWeather();
 matchEntryLight(weather, true); // Starts at wet + dusk (Afterglow)

 const transitions = [
  ["weather", "clear"],
  ["weather", "cloudy"],
  ["weather", "rain"],
  ["weather", "mist"],
  ["period", "day"],
  ["period", "night"],
  ["period", "dusk"],
  ["weather", "wet"]
 ];

 for (const [key, val] of transitions) {
  assert.equal(weather.select(key, val), true);
  // Step through intermediate transition frames — filter must NEVER drop to 0 on frame 1 or settle to 0.
  for (let i = 0; i < 12; i++) {
   const mix = weather.step(0.05);
   const { glow, wx, tourAfterglow } = flightLighting(true, mix);
   const grade = computeFilmGrade({ filterOn: true, glow, wx, tourAfterglow });
   assert.equal(grade.strength, 1, `filter strength dropped during ${key}=${val} step ${i}`);
   assert(grade.warmth >= 0 && grade.warmth <= 1);
   assert(grade.shafts >= 0 && grade.shafts <= 1);
  }
 }
});

test("rain and mist enable clarity compensation while filterOff cleanly disables grading", () => {
 const mistGrade = computeFilmGrade({
  filterOn: true,
  glow: false,
  wx: { cloud: 0.5, wet: 0.28, rain: 0, mist: 1, dusk: 1, night: 0 },
  tourAfterglow: 0
 });
 assert.equal(mistGrade.strength, 1);
 assert(mistGrade.clarity > 0.5, "mist should boost clarity compensation so haze does not wash out the filter");
 assert(mistGrade.warmth > 0.85, "mist at dusk should preserve warm dusk highlights");

 const off = computeFilmGrade({ filterOn: false, glow: true });
 assert.deepEqual(off, { strength: 0, warmth: 0, night: 0, shafts: 0, clarity: 0 });
});

test("quantizeReflectionLight collapses micro-steps during weather transitions", () => {
 const a = quantizeReflectionLight(0.99, 0, 0.40);
 const b = quantizeReflectionLight(0.97, 0, 0.41);
 assert.equal(a, b, "small per-frame blend changes should reuse the cached planar reflection");
 const c = quantizeReflectionLight(0.1, 1, 1);
 assert.notEqual(a, c, "major lighting shifts should still trigger a reflection update");
});
