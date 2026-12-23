# 22 December 2026 — physical campus landmark alignment

Source: owner-provided TAR UMT Kuala Lumpur Main Campus Location Map (KLCampusMap (2).pdf, page 1, metadata 27 July 2026). This is the university's schematic map, **not a surveyed elevation or engineering CAD plan**. The supplied PDF has vector building and court outlines. Alignment audit against independent SA, SC, SD, SE and SF footprint centers establishes the existing 1900-wide game diagram. A 1496×963 PDF point maps to the diagram frame with the single scale factor 1900/1496; then the established `mapRoad(px,pz) = [(px-725)*.34,(pz-625)*.34]` converts to game world X/Z. The five independent vector-centre residuals are <0.05 pixels at an 1800px preview. No global origin/rotation change or arbitrary per-building shuffling is warranted.

## Rules
- Use the official map for footprint identities, ordering, orientation and adjacency. Preserve photo-fitted ground routes, existing grade supports and collisions where the schematic cannot resolve them.
- Change actual 3D geometry where there is a confirmed mismatch; map display should derive from the same model parameters. No new speculative entrances or exact height claims.
- Existing photo-grounded architecture, V11 visual stack and common/present/after era graph are unchanged unless explicitly listed below.
- Map-only features do not add a teleport destination. Existing support-aware arrivals and road datum remain intact.

## Implemented: sports precinct
The PDF shows three separate pickleball courts stacked north-to-south west of one north–south futsal/netball court, south of DTAR and east of Arena. The previous game painted one longitudinal pickleball court and mounted one net. The 3D surfaces, three transverse playing areas, their net posts/physical colliders, and map rectangles now use one footprint definition. Existing slab, futsal shelter/goal envelope, grades and walk corridors are retained. Exact court dimensions are fitted to the game's established slab, not represented as on-site measurements.

The south precinct retains two full basketball courts, two volleyball courts and the single uncovered west-edge 3×3 hoop court. Original PDF vector paths 97/863, 829/835 and 841 corroborate this ordering. The two volleyball playing decks now have equal 11×16 game-unit dimensions; the southern 18-unit structural slab/runoff, roof, approaches and net/colliders remain. The eastern Gate 1 basketball court is a photo-fitted exception: its measured game paint is narrower than the PDF glyph; moving it to a schematic symbol centre would risk the actual gate/foyer connection.

## Implemented: building outlines
- Block M and Block V: two separate upper wings and two links using the PDF vector topology and existing shell envelopes; ground collider, slope and current access retained. No new internal rooms or public passages inferred.
- Block SB: traced nine-corner upper shell/roof instead of one stock rectangle, maintaining the proven lower ground envelope and covered court–SA–SB return route. A trial ground-level footprint change was rejected by navigation regression; it was not shipped.
- Block G/Red Bricks: west projecting outer volume following the official connected outline, with existing public dining doors, forecourt, west garden and route clearance retained. Exact facade/height and internal function are unverified, so no new accessible interior.
- DK 1–8: actual existing model shells and ordering checked; no unnecessary building moves. The atlas now reads their real model roof dimensions.
- Sports Complex/UA: existing SE return was already built and collided with the hall; the atlas now draws its actual two roof caps instead of inventing a second appendage.
- The two pool basins and existing Club House/Heritage Kitchen/UA access were retained. The original sheet's composite Club House outline is not a sufficient source for blocking the photo-fitted east pool deck. No arbitrary basin expansion, fence deletion or door guessed.

The atlas now renders all nine individual court playing polygons from the real world sources, exact SB/UA/red-bricks and M/V roof shapes, and the eight DK roofs. Visit-zone envelopes use a separate visual style so broad area bounds are not mistaken for physical building outlines. No new travel destinations were invented.

The independent 35-landmark registration table is in OFFICIAL-LANDMARK-REGISTRATION-2026-12-22.md. Baseline positional residuals and source vector sequence numbers are recorded there; a large discrepancy between a printed gate label and a model gate is not a valid measurement. See NORTH-OFFICIAL-LANDMARKS-2026-12-22.md for the north cluster and Club House evidence limitations.

## Integration verification
`npm test`: 631/631 on the integrated source. `npm run build` and `npm run pack`: passed. Separate matched model projections/renderings verify the court, roof and outline corrections. A full first-person GPU play-through was not performed in this turn; the geometry, terrain, collision and route checks are real automated validation, not a substitute for that visual acceptance.
