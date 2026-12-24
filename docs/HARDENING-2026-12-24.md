# Campus hardening · 24 December 2026

This review starts from `75e9a94` (terrain preparation and road elevation reuse). It preserves the intended campus scale, architecture, existing controls, two eras and original map registration. All measurements below concern the game, not surveyed reality.

- Dedicated QA checks: Malinja to Yum Yum and back, 7,018 movement increments; both flights, lighting and reset. Pool Full and Lite walks in both eras, boundary collision and water-basin refusal passed. [Proof data](qa/2026-12-24-hardening/).

- **Release guard:** `npm run verify` combines unit tests, production build, offline pack and exact byte comparison. The release-check test fails even when one byte is stale. A read-only GitHub workflow verifies the production package on PR and main updates; its process cannot modify the repository.

## Reproduced and repaired

- **Arena apron:** after the Gate 1 shoulder was regraded, long mesh triangles interpolated the slope into the flat inner slab (maximum observed error 0.727 mm). Split conformingly at the x = −15 grade breakline, retaining striped inlays, triangulation winding and the original grade. Full/Lite apron probes pass unchanged tolerance; 25,529 open body samples are clear.
- **DTAR east drive:** the global terrain mesh refinement changes left Lite's dedicated road-edge refinement incomplete at its previous 512-vertex cap. Reserve 640 vertices locally (531 needed, Full 486); keep the original footprint and 1.4 cm refinement tolerance. The 441-point audit in both tiers finds 436 pavement/mover comparisons and no terrain above road; max foot/top differences 10.625 mm Lite / 8.761 mm Full. No global terrain or mover tolerance relaxed.
- **Gate 1:** browser QA used the removed single `entranceBoom` variable after dual arms shipped; querying the real player state raised a ReferenceError. Retain the legacy right-arm QA fields and report both current arms separately. The production interface remains free of QA hooks. The performance audit now checks the actual time-sliced instancing and independent boom shadow updates.
- **DTAR south exit:** browser replay found both Gate-to-Hall and DTAR routes hit a 35.5 cm drop off the final existing stair. Fit a small exterior landing to its original DTAR pad and feather into the existing south approach, without adding fictional stairs or changing the player's step limits.
- **Library east parking:** the two real photo-fitted bay strips were batched with generic matte library surfaces and not shown explicitly in both maps. Separate only their actual asphalt and paint (same geometry and colors), and share their original coordinates with the aerial texture, downloadable map and walking atlas. The audit can now identify actual existing parking: 29.1% of the source parcel has dedicated surface evidence, 17.4% exposed. This is **not** a new 29.1% of paved ground, and it does not resolve the entire schematic staff lot. Tests raycast the new physical parking mesh and independently compare both mapped strips.

- **Pool / UA west parking:** the official parcel #174 contained a separately visible, unobstructed and very gently graded strip (diagram bounds 745–767, 331–407; 193.283 model m²). Surface only this verified portion, preserve old curb and vehicle entries, no invented parking bays. Matched full-scene scans find 380/380 strictly interior samples are actual exposed soil before, 380/380 actual registered asphalt after, no previous solid or transport. The same parcel moves from 42.6% to 51.3% identified surface evidence; H04 crosses the existing criterion. The 17%-slope north bank remains unmodified.
- **Startup / local storage:** texture upload residency now belongs to each GPU renderer and texture version, invalidates on context loss and retries a failed upload. A rejected/blocked IndexedDB open no longer poisons correction or photo storage until reload; a version change closes its old connection.

- **Flight environment:** actual Malinja/flight playback showed Default reverted wet dusk to clear day because weather controls changed the same mutable Afterglow switch used as the default. Capture independent launch lighting and apply it to both free flight and guided flight, including non-default overview selections; reset/replay return to original look and reset restores 1× speed and 2026. Both wet-dusk and foggy-night entry scenarios now pass real browser UI tests.
- **First Lunch story:** distinguish a typed question about next time from a parting promise; preserve valid local progress and repair inconsistent saves without allowing the player to skip required conversation topics.

## Full-scene verification

- Browser QA after the terrain/exit and supplemental parking repairs: 110 fixtures forward and reverse, both eras, Full and Lite: **880/880 journeys**, **192/192 arrivals**, 868,280 mover increments and no JS errors. The same QA pack passed the additional all-pairs overview route sweep: 992/992 directed journeys in each quality tier (1,984 total), 4,929,370 increments. These tests use the actual emitted world mover, not a substitute path model. A second all-pairs test calls the game’s actual `follow()` controller with alternating frame intervals (16/33/55/40 ms): 1,984/1,984 routes reach their destination, 5,377,988 controller ticks and zero exceptions. [Summary data](qa/2026-12-24-hardening/)
- Road-surface audit: all raw residuals retained (147 Lite, 176 Full); every separately measured visible upper surface is within 30 mm of the mover, worst 27.35 mm. These figures do not certify every unmarked square metre.
- Desktop (1440×900) and mobile (393×852) Playwright smoke exercises search, location selection, navigation swap, weather presets, draft edit/undo/save/reload/reset, offline correction save/delete, stock album, campus data, initial entry and production QA exclusion. Explicitly offline; no network requests or JS errors. See the test scripts for reproduction.
- Map audit (latest physical parking tags): 247 grid cells, 143 eligible; 117 at or above the existing 70% matching criterion, 26 partial/conflicting; 96 unlabelled and 8 symbol/context only. 12/14 parking groups have dedicated exposed surface evidence above the existing 2% threshold (previously 11). All 106 feature groups, four geometry pass invalid-ID counts (zero), source hashes, and remaining gap ledger are retained in `docs/qa/2026-12-24-hardening/`.

- Dedicated QA checks: Malinja to Yum Yum and back, 7,018 movement increments; both flights, lighting and reset. Pool Full and Lite walks in both eras, boundary collision and water-basin refusal passed. [Proof data](qa/2026-12-24-hardening/).

- **Release guard:** `npm run verify` combines unit tests, production build, offline pack and exact byte comparison. The release-check test fails even when one byte is stale. A read-only GitHub workflow verifies the production package on PR and main updates; its process cannot modify the repository.

## Reproduce

```sh
npm ci
npm test
npm run perf:check
TAR_QA=1 npm run build && npm run pack
# Set CHROMIUM_PATH to an installed Chromium; Playwright must be available.
CHROMIUM_PATH=/path/to/chromium LITE=1 ROAD_PROOF=1 PROOF_DIR=/tmp/tarumt-qa node scripts/campus-regression.cjs release/TAR-UMT-The-Campus-After.html
CHROMIUM_PATH=/path/to/chromium PROOF_DIR=/tmp/tarumt-qa node scripts/overview-route-regression.cjs release/TAR-UMT-The-Campus-After.html
# Repeat the two commands with the other quality tier. Keep the QA bundle private.
npm run build && npm run pack
cp release/TAR-UMT-The-Campus-After.html play/index.html
CHROMIUM_PATH=/path/to/chromium PROOF_DIR=/tmp/tarumt-ui node scripts/overview-ui-regression.cjs play/index.html
```

The map is not a surveyed as-built plan. The remaining orange cells include open hostel shelter areas, the original pool/UA and TTSS/CITC photo-fitted context, C/D parking footprint conflicts, and exterior boundaries. Do not pave through existing buildings, alter the fixed audit denominator, or pretend an orange pixel establishes missing real-world geometry. New reference-backed physical improvements should be measured separately from semantic identification.
