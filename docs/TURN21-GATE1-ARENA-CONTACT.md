# Gate 1 to Arena: physical continuity pass

The names in this report refer to modeled places, not survey coordinates.
Comparisons are to the V8 build after the earlier Gate 1 asphalt edge repair.
See TURN20-GATE1-ARENA-EVIDENCE.md for the dated reference audit.

1. **Transverse street west approach.** The legacy sidewalk was a long rigid box raised at its midpoint. Near the west tip it diverged by up to 2.801 model units from its intended grade. Both sides' existing slabs, kerb faces and lane dashes now sample the same profile as the road. The sidewalk height residual was .00609 in the isolated sweep versus the .155 modeled sidewalk finish. Tested road paint remains .00580–.01513 above actual asphalt. The slab underside at the west end is already below grade; do not invent a connector to erase that visual end.
2. **Gate 1–KL162 pavement.** Two planted figs and one palm had been moved onto, or over, the paved walk by the deterministic road plant fitter. Shift those affected transforms into existing green verge with low-root clearance; keep the trees' asset, seed and counts. Keep all actual roadway, stop, shelter and fence positions. The QA route uses existing surfaces only; it does not assert a real-life shortcut or pedestrian crossing.
3. **Opposite built edge.** The existing representative row is not a real parcel reconstruction. Pieces from each of the 13 low lots were being sampled independently against the terrain, causing holes under rear walls and split roof ridges. Mount each existing shell on its original front datum, with a buried plaster base and closed gable beneath the same roof sheets. Footprints and collisions unchanged.
4. **Arena inner service lane.** Close only the existing exposed service kerb edge and shoulder return at the Arena end and their bend, not the full network. The separated bank is not replaced with paving. Close the exposed two edges of the nearby descending pedestrian connector below their current top surfaces. Keep the main line, inner straight section, mouth/crossing interruptions, stop and terrain height field unchanged. Existing Full/Lite generated road mesh budgets still hold.
5. **Gate 1 booth notices.** Use the observed dual panels on the existing road-facing glass. Procedural replacement artwork is not an embedded photograph, and it changes no rules, barriers or access.

**Deliberately unchanged:** the larger Arena court-side crossfall (model maximum near 27.7%, not a surveyed real percentage), actual accessibility and gate opening rules, exact real West front kerb heights, off-campus building geometry, campus lighting/post-process, and Rimba terrain. No new drop-off, grade system or route invented.

## Integration checks
- npm test: 453 passing, zero failures or skipped cases.
- npm run build and npm run pack: passed; production single-file HTML has no QA hook.
- Current road/terrain surface screen: 57 generated corridors and 11,724 samples per tier; no new height, buried or raised flags. 108 intentionally omitted generated-layer samples per tier were already resolved by site-specific overlay/retaining layers in the previous screen. This is an automated surface screen, not a survey or a 1:1 visual guarantee.
- Merged road edge renderer: 99,953 Lite / 109,256 Full triangles over 64 surface batches. No invalid, inverted or collapsed faces. The court-side walk now passes both topological edge and height regressions without changing its top surface.
