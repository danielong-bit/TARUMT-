# Copy-ready flight direction — TAR UMT KL

Continue the newest `danielong-bit/TARUMT-` Three.js/Vite source. Do not reset to an old V11/f8dce97 commit. Preserve existing campus map, terrain, collision, era/weather, Last Light visual direction, official logos and English HUD. Treat AI reference prompts as ideas, not verified campus measurements.

## Goal

Make a memorable 60–90 second continuous cinematic tour and a playable free-flight experience, not a fast flyover of generic roofs. Use the real game model, with the same camera/lighting appearance as walking. First reproduce the camera-turn hitch with actual browser profiling and fix its measured root cause before adding camera effects. Do not disguise stutter with artificial timing.

## Shot sequence
1. **Gate 1 — Arrival (0–8 s):** eye-level, symmetrical centered logo and real approach. Hold briefly; slow forward push and gentle crane rise. Keep railings, bus stop, road and campus scale legible.
2. **Arena — Signature facade (8–18 s):** slow lateral arc past the big Arena logo and columns, with deliberate composition and a stable horizon. Rise toward the open Bayu Walk entrance.
3. **Bayu Walk (18–30 s):** smoothly enter only through an evidence-confirmed open route. Glide around the escalators/upper balconies at a believable height; use a verified exterior reveal instead if clearance is unknown. Never force an inside passage through geometry.
4. **DTAR and pool (30–45 s):** one clean facade hero moment, then a controlled pool pass that retains the blue columns, curved canopy, and clear water. Fly under the roof only after verifying an unobstructed route using actual colliders and headroom.
5. **CITC, Gate 2 and Library (45–68 s):** brisk climb over connecting streets, then slow down for clear CITC and Library silhouettes. Include Red Bricks if the framing and route genuinely support it; no invented shortcuts or random orbit.
6. **Skyfield — Finale (68–90 s):** land the composition on the rooftop track and seats; climb and pull back to the whole campus, stable horizon and a restrained English title “TAR UMT · Kuala Lumpur Campus”.

These durations are flexible; landmark visibility and safe continuity outrank hitting timestamps. If a location cannot be verified, keep the route on a safe visible exterior and label the omission.

## Camera engineering
- Inspect the current real flight route, controls, camera, shadow/reflection and grade systems. Use staged connected splines or verified corridor segments with arc-length tables, speed/acceleration continuity, bounded jerk and precomputed target orientation. Do not blindly use one global Catmull–Rom curve where control points could overshoot a wall, roof or pole.
- Hero glide around 2–5 m/s; transit around 12–25 m/s where space permits. Ease speed at each transition; subtle bank up to 4° and restrained FOV change only if it improves footage. Smooth yaw/pitch independent of FPS; keep the horizon level on hero shots. No repeated allocations in per-frame route or GPU hot paths.
- Keep manual flight controls separate and predictable. Preserve era/weather changes without repositioning camera; add chapter skip, play/pause and speed controls only when safe. A chapter jump must visibly transition or be explicitly labeled, never masquerade as a continuous take.
- For clearance, sample position and swept camera volume at <=0.25 m through narrow interior segments, <=0.5 m in open air, and check actual terrain, roofs, railings, poles, trusses and dynamic obstacles. Use the existing mover/flight collision and physical coordinates. Test the original route and new route both; no test weakening. Include exact minimum measured clearances, failures and omitted sections.

## Quality gates
- Compare before/after actual footage at the same pose, settings and resolution; inspect turns, exposure, shadow stability, reflections, frame-time spikes and FPS/GPU submission separately. Test both 2026 and 2126, day and wet night. Do not claim actual stable 60 FPS if software browser evidence only shows UI rAF callbacks.
- For final recorded video, capture real gameplay frames from that route at 1080p/60 if the machine sustains it (or disclose actual resolution and rate). For a cinematic export, a deterministic fixed-step recording may be rendered at available throughput; identify it as fixed-step game capture, not real-time FPS. No pre-rendered fake gameplay. Use existing game audio only if available/authorized.
- Run npm test, npm run perf:check, npm run build, npm run pack; verify the two offline HTML hashes. Commit/push validated work and report sources, exact route and performance measurements, visual screenshots, known limitations and next steps.
