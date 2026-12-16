# Block Z • Fernhouse exterior and planted approach

Choose **G → Sports Complex**. In the game, either head along the public pool veranda toward the small return wing, or follow the upper perimeter to the taller end bay. The existing planted bend connects the views. This is a closed exterior, not a new guestroom, entrance or level.

## What the sources establish

- The supplied TAR UMT KL campus location plan (July 2026) labels Block Z and Fern House together, northeast of the pool and north of Y. Its three joined diagram shapes correspond to drawing indices 65–67 in the supplied file. These are **not** room numbers. The hostel is elsewhere.
- The university’s [CPE Fernhouse flyer, page 1](https://www.tarc.edu.my/files/cpe/4CA238BF-9C7C-4139-AF27-7C8050B357B0.pdf#page=1) and [2018 flyer, page 1](https://www.tarc.edu.my/convo/campbell/img/c3%20FernHouse%20Flyer_05092018.pdf#page=1) reuse **one** exterior photograph. It shows a high glazed end bay, two rows of curtained dark-framed windows, terracotta brick panels, a warm lower wall, pale cornice, tile roof and open roof sign. They are not independent proof of the current condition.
- The university’s [CPE venue listing](https://www.tarc.edu.my/cpe/programme_detail.jsp?feid=DFF05107-F151-4F36-B4AE-8B04D7F385FE) connects Fernhouse to Z. Its [opening announcement](https://www.tarc.edu.my/news.jsp?cat_id=56EBCDAD-D3D4-4D3B-8AC4-44CAF115AE1E&fmenuid=63470210-0077-4156-8326-47DE252878A7&news_id=3C094AE2-EA87-4CB1-8545-62F43B6A17A3) identifies the building as a guest house.

We applied the photo’s exterior details to the upper solid box and kept the lower mass as a quiet closed return. **Compass orientation, window counts, heights, the split between the two end masses, the planted connector and walk gradients are game interpretations.** The diagram does not establish a real public shortcut. No private interior, accommodation route, or unconfirmed doorway was added. No reference pictures are bundled; the fern, lettering, masonry, glass and tiles are built locally. The alternative timeline is fictional.

## Terrain checks

The old two rigid render slabs could float over, or sink under, the hill while the player still walked on the correct grade. Each new apron uses its own subdivided geometry draped over the existing profile. The building itself stays vertical. Both wings retain the old collider dimensions; the green passage, planting beds, seeded ecology, terrain and player support are unchanged.

From the game source:

```sh
node --test test/fern-guesthouse.test.mjs test/terrain-corridors.test.mjs test/campus-infill.test.mjs
node scripts/campus-pack-smoke.mjs test/fern-public-walks.json
node scripts/road-sight-audit.mjs . --routes=test/fern-public-walks.json --strict
```

Repeat the last two commands with `--lite`. The route file defines both game approaches and negative controls at sealed walls and planting beds. The tests walk both ways at three strides in both quality tiers and probe actual apron triangles and the space above them. A successful test verifies game geometry, not real-world directions.
