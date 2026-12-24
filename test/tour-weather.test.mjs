import test from "node:test";
import assert from "node:assert/strict";
import { createTourWeather, tourAfterglowWeight } from "../src/tour-weather.mjs";
test("weather, time and speed independently converge without input jumps", () => {
 const w = createTourWeather();
 assert(w.select("weather", "rain")), assert(w.select("period", "dusk")), assert(w.select("speed", ".75")), assert.equal(w.mix.rain, 0), assert.equal(w.mix.speed, 1), assert.equal(w.mix.dusk, 0), w.step(0.05), assert(w.mix.rain > 0 && w.mix.rain < 0.2 && w.mix.dusk > 0 && w.mix.speed > 0.75);
 for (let i = 0; i < 120; i++) w.step(0.05);
 assert.equal(w.mix.rain, 1), assert.equal(w.mix.dusk, 1), assert.equal(w.mix.speed, 0.75), assert(w.select("weather", "wet")), assert(w.select("period", "night")), w.step(0.05, !0), assert.equal(w.mix.rain, 0), assert.equal(w.mix.wet, 1), assert.equal(w.mix.night, 1), assert.equal(w.mix.dusk, 0), assert.equal(w.select("weather", "constructor"), !1), assert.equal(w.select("speed", 99), !1);
}), test("V11 Afterglow activates for rain-after dusk only and blends without a threshold jump", () => {
 const w = createTourWeather(); w.select("weather", "wet"), w.select("period", "dusk"), assert.equal(tourAfterglowWeight(w.mix), 0), w.step(0.05), assert(w.mix.afterglow > 0 && w.mix.afterglow < 0.2);
 for (let i = 0; i < 120; i++) w.step(0.05); assert.equal(tourAfterglowWeight(w.mix), 1); for (const weather of ["mist", "rain", "clear", "cloudy"])
  w.select("weather", weather), w.step(0.05, !0), assert.equal(w.mix.afterglow, 0);
 w.select("weather", "wet"), w.select("period", "night"), w.step(0.05, !0), assert.equal(w.mix.afterglow, 0);
});

test('a tour keeps its independent entry look even after changing the live weather',async()=>{
 const {captureFlightEntry}=await import('../src/tour-weather.mjs');
 const source={hour:21,weather:'mist',sync:true};const saved=captureFlightEntry(source,true);
 source.weather='rain';source.hour=14;source.sync=false;
 assert.deepEqual(saved,{hour:21,weather:'mist',sync:true});assert(Object.isFrozen(saved));
 assert.deepEqual(captureFlightEntry(null,true),{hour:18.75,weather:'wet',sync:false});
 assert.deepEqual(captureFlightEntry(null,false),{hour:14,weather:'clear',sync:false});
});
