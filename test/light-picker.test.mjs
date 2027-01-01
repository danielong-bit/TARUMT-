import assert from 'node:assert/strict';
import test from 'node:test';
import {malaysiaTime} from '../src/light-picker.mjs';
import {easedProgress,withLightFade,walkExposure} from '../src/light-transition.mjs';
import {lightPreset} from '../src/overview/clock.mjs';
import {skyTarget} from '../src/overview/light-fade.mjs';
import {createTourWeather} from '../src/tour-weather.mjs';

test('the Auto label shows real KL minutes, independent of scene presets',()=>{
 assert.equal(malaysiaTime(Date.UTC(2026,11,31,16,8)),'00:08 MYT');
 assert.equal(malaysiaTime(Date.UTC(2026,11,31,9,47)),'17:47 MYT');
 assert.equal(skyTarget(lightPreset('night')).night,1);
 assert.equal(skyTarget(lightPreset('dusk')).dusk,1);
 assert.equal(skyTarget(lightPreset('day')).night,0);
});
test('live lighting restarts at the current mix and reaches the exact selected preset',t=>{
 let ms=0;
 t.mock.method(performance,'now',()=>ms);
 const w=createTourWeather(),renderer={toneMappingExposure:1};
 const set=period=>withLightFade(()=>{
  walkExposure(renderer,period==='night'?1.2:1);
  w.select('period',period);w.select('weather','wet');w.step(.016,true);
 });
 set('night');assert.equal(w.mix.night,0);
 ms=750;w.step(.016);assert.equal(w.mix.night,.5);assert.equal(renderer.toneMappingExposure,1.1);
 set('dusk');assert.equal(w.mix.night,.5);
 ms=2250;w.step(.016);assert.equal(w.mix.night,0);assert.equal(w.mix.afterglow,1);assert.equal(renderer.toneMappingExposure,1);
 assert.equal(easedProgress(1800),1);
 w.select('period','day');w.step(.016,true);assert.equal(w.mix.dusk,0);
});
