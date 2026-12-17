# Arena / Gate 1 · the fence-side service kerb

The [PAM daytime side photograph (panel 05)](https://cdn.prod.website-files.com/63a04a5ecee774da6debc0ba/6a768e4a0955b2e9f13e3f21_05.avif) and [opposing-angle panel 03](https://cdn.prod.website-files.com/63a04a5ecee774da6debc0ba/6a768e4b0955b2e9f13e3f47_03.avif) support a short alternating black/off-white kerb **inside** the existing Arena fence, beside the painted internal service lane. In the prior game build this particular run rendered entirely charcoal because the stripe index reset at the end of each spline span. The photographs do not justify extending the markings onto the court-side edge, into the portico mouth, or onto the public KL162 road.

The small repair only re-tessellates and reuses the existing dark and light kerb finishes on one fence-side panel in the current road model. The four model bands and their exact lengths are an approximation of the pattern, not a survey. Checked old/new render captures at identical location, era, lighting and field of view. Geometry and colours outside the small panel were unchanged in the independent sample. Nothing changes the road surface profile, road-edge extent, collision, bus-stop position, teleport, world lighting or art modules.

## Validation receipts

- 459 automated tests passed, including two new fence/other-side stripe checks. Production Vite build and single-file offline pack passed.
- Independent source-probe replay: 460 paired sidewall rays and 1,956 unchanged downward probes outside the panel; local top numerical difference at most 0.013 game units; no inverted/degenerate faces. Road surface draw batches remain 64; triangles are 99,983 Lite and 109,287 Full. This confirms local rendering, not a campus survey.
- `kerb-comparison.jpg` is an actual PC browser render, not reference imagery or a mock-up. Only the right-hand lane-edge inset changes.

Continue to keep actual Arena east-wing level placement, the road-to-wing route and precise crossfall distinct. The public plans support plan overlap and an attached upper wing, not the unavailable ground-floor section. An indoor study can explore only details independently shown in facility photographs; do not replace the game’s ground navigation without evidence.
