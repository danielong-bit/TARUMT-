# V17 gate / car-park pedestrian grade replay

The JSON files are **offline emitted scene geometry checks**, not rendered screenshots. The script captures the actual graded road/terrain/parking/apron triangles and uses the production standing character mover. It samples the 3 physical gate thresholds plus the 12 official parking entrances; it does not extrapolate these fifteen locations to the whole campus.

Each gate crossing spans 9 m. Each parking trace starts 1.5 m inside the modelled parking approach and finishes 1.5 m beyond the mapped connection on the roadway side. Left/centre/right (±0.45 m) are walked continuously in both directions with steps at most 15 mm. A blocked start, failed movement, missing top or absolute sole-to-top deviation >3 cm is reported separately.

The foundation check samples four corners of **each actual emitted concrete segment or lamp plinth**, not one representative bounding box per lot. Embed is intentional: compare the rendered ground to the interval between the concrete side bottom and the concrete top. An extra check verifies the intended curb top (+0.108 m relative to its local grade) and the flat lamp plinth top (+0.13 m above its highest ground corner). Gate apron summaries use unique quad centres and report occupied positions separately from reachable ones. A booth or an upright barrier base is not a walkable surface.

Reproduce from the checked-out source:

    node scripts/qa/v17-ingress-grade.mjs full - docs/qa/v17-ingress/full.json
    node scripts/qa/v17-ingress-grade.mjs lite - docs/qa/v17-ingress/lite.json

To include the latest complete browser collision/support inventory, replace the dash with the JSON exported by `window.__campus.gradeSeamInputs()` from that build (the JSON records distinguish that case). On-screen checks must be separate.
