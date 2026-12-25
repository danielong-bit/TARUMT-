import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_PARALLAX_YAW,
  MAX_PARALLAX_PITCH,
  computeParallaxTarget,
  stepParallax,
  createCoverState,
  focusCoverControl,
} from '../src/cover-stage.mjs';

test('computeParallaxTarget maps viewport edges cleanly and respects reduced motion', () => {
  const center = computeParallaxTarget(720, 450, 1440, 900);
  assert.equal(center.yaw, 0);
  assert.equal(center.pitch, 0);

  const rightBottom = computeParallaxTarget(1440, 900, 1440, 900);
  assert.equal(rightBottom.yaw, -MAX_PARALLAX_YAW);
  assert.equal(rightBottom.pitch, -MAX_PARALLAX_PITCH);

  const reduced = computeParallaxTarget(0, 0, 1440, 900, true);
  assert.deepEqual(reduced, { yaw: 0, pitch: 0 });

  const bad = computeParallaxTarget(NaN, Infinity, 0, -10);
  assert.deepEqual(bad, { yaw: 0, pitch: 0 });
});

test('stepParallax smoothly approaches target and returns to origin when inactive', () => {
  let state = { yaw: 0, pitch: 0 };
  const target = { yaw: MAX_PARALLAX_YAW, pitch: -MAX_PARALLAX_PITCH };
  for (let i = 0; i < 60; i++) state = stepParallax(state, target, 0.016, true);
  assert.ok(Math.abs(state.yaw - MAX_PARALLAX_YAW) < 0.001);
  assert.ok(Math.abs(state.pitch + MAX_PARALLAX_PITCH) < 0.001);

  for (let i = 0; i < 60; i++) state = stepParallax(state, target, 0.016, false);
  assert.ok(Math.abs(state.yaw) < 0.001);
  assert.ok(Math.abs(state.pitch) < 0.001);
});

test('createCoverState enforces mutually exclusive popovers, era toggle, and backdrop dive-in', () => {
  const cover = createCoverState(0);
  assert.equal(cover.openPanel, null);
  assert.equal(cover.era, 0);

  assert.equal(cover.togglePanel('places'), 'places');
  assert.equal(cover.togglePanel('options'), 'options');
  assert.equal(cover.togglePanel('options'), null);

  // Clicking backdrop while panel is open dismisses panel without entering
  cover.togglePanel('places');
  assert.equal(cover.shouldBackdropEnter({ isDirectBackdrop: true, hasOpenPanel: true, isDisabled: false }), false);
  assert.equal(cover.openPanel, null);

  // Clicking clear backdrop when no panel is open enters immediately
  assert.equal(cover.shouldBackdropEnter({ isDirectBackdrop: true, hasOpenPanel: false, isDisabled: false }), true);
  assert.equal(cover.shouldBackdropEnter({ isDirectBackdrop: true, hasOpenPanel: false, isDisabled: true }), false);

  assert.equal(cover.setEra(1), 1);
  assert.equal(cover.setEra(0), 0);
});

test('opening a cover popover focuses the first genuinely visible enabled control without scrolling', () => {
  const calls=[];
  const control=(name,{hidden=false,rects=1}={})=>({
    closest(selector){assert.equal(selector,'[hidden]');return hidden?{}:null;},
    getClientRects(){return Array(rects);},
    focus(options){calls.push([name,options]);}
  });
  const panel={querySelectorAll(selector){
    assert.match(selector,/button:not\(:disabled\)/);
    assert.match(selector,/input:not\(:disabled\)/);
    return [control('hidden',{hidden:true}),control('display-none',{rects:0}),control('visible'),control('later')];
  }};
  assert.equal(focusCoverControl(panel),true);
  assert.deepEqual(calls,[['visible',{preventScroll:true}]]);
  assert.equal(focusCoverControl({querySelectorAll:()=>[control('hidden',{hidden:true})]}),false);
  assert.equal(focusCoverControl(null),false);
});
