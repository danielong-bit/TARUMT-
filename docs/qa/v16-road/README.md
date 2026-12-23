# TAR UMT · final physical road contact

See `summary.json` for per-surface denominators and verdict. This is a render-triangle-centroid check of six tagged pavement types against player soles, not a survey and not a claim that every point in the campus is flawless. The raw flag count remains 113 because it deliberately includes lower polygons covered by another real surface. Of these 113, every visible upper surface is within 0.03 m (maximum 0.02735 m). Every residual and every separate upper mesh, face index and world coordinate is recorded in the CSV. The independent observer evaluates world-space triangle intersection including nonuniform transforms and instances on the exact combined offline QA HTML, using native Three scene observation. It uses no third-party imagery and does not alter the game. 

- `113-contact-samples.csv`: surviving raw flags and independently verified upper surfaces.
- `138-before-contact-detail.csv`, `25-same-face-before-after.csv`: pre-R4 locations and benchmarked Gate 2 kerbs / CITC paint.
- `all-intersections.json`: unrounded-check source data and SHA-256 of QA build (reported output rounded to 5 decimals).
- `baseline-centroids.json`: previous scan inputs for the repeat test.

Reproduce against the checked-in project with the packed, QA-enabled HTML and the external Playwright / Chromium runtime:

```sh
TAR_QA=1 npm run build && npm run pack
CHROMIUM_PATH=/path/to/chromium node replay-final-packet.cjs release/TAR-UMT-The-Campus-After.html baseline-centroids.json all-intersections.json
```

Fourteen walk-support perimeter/route-end candidates are outside this contact test. A passing paved-surface contact must never be used to mark those exposed/inconclusive edges navigable.
