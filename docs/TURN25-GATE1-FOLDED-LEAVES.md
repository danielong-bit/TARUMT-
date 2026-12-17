# Gate 1 · visible folding leaves and collision contact

This is a repair to the game model, not a new campus shortcut. The main lanes, island, stops, terrain, artificial roadside layout, signage and lighting are not relocated.

## Mismatch and scope

Both Gate 1 timelines previously inherited a legacy rectangle tapering roughly from local |u|=7.55 to 13.89 at v=2.10. The loaded 2026 gate steel actually folds from local |u|=7.39174 to 11.69826, centered near v=1.72. It is only 0.024 deep there; the already-installed caps extend to about |u|=11.726. Walking around either end near local |u|=12.10–12.30 hit air in 2026. The same old blocking rectangle also covered visible old lattice across the otherwise open corner in 2126.

With the Blender gate available, the original cap placement defines a shared footprint: the present gate mesh and collision share its positions, and the weathered visual leaf now uses the same local endpoints while retaining the previous cross-braced texture/material, wear and supports. The common oriented collision rectangle has a 0.05 game unit margin around the authored endpoints before normal player radius. The no-GLB procedural fallback retains its original leaf mesh and physics. Gate yaw, movement limits, ground, collider engine, era controls, the KL162/near-side markings and the main gate lanes are unchanged.

## Regression shape

- Fresh test fails twice with the old collider (Full and Lite) and proves the no-Blender control still rejects passage at the visibly longer leaf. On the fix, both sides allow approach and exit in both directions at standing and crouch height, while direct impacts on the actual leaf still stop.
- Numeric labels are in the existing game's gate-local model frame with the same 0.559-rad gate mapping. They are not survey dimensions or instructions for using the real gate.
- The gate viewer keeps ordinary desk controls; this fix adds no debug option to the production artifact.

An independent source/physics check used 2,441 collider registrations and 410 supports per render profile. The updated model completed 40 narrow-corner round trips and eight natural-approach round trips, with zero horizontal error over 11,136 requested movements. Main-lane reference traces and positive fence collision controls were unchanged. CPU ray checks from both directions and through both visual-era trees found no hard geometry in the restored gaps; Aftermath soft foliage may still cross those sightlines. These are model checks, not a substitute for visual/keyboard QA.
