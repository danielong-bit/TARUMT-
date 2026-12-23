# Campus guide and wet-weather rendering

The starting point was `9a65a31`. The V14 workbook's patch queue refers to
`49b6b17`. The later scene already includes the DTAR outer drive, WK-27,
the pickleball solar roof and the CECE canopy. The workbook sections on
gates, roads and walkways informed the guide changes below.

## Map registration

All distances are in game metres. These checks measure agreement between
the G map and the rendered campus. The official raster census remains separate.

| Gate | Old pin (X, Z) | Portal centreline (X, Z) | Pin shift |
| --- | --- | --- | --- |
| 4 · CECE | 94.86, 66.98 | 98.27, 64.18 | 4.42 m |
| 5 · Hostel | 196.18, −136.34 | 193.14, −136.50 | 3.05 m |
| 6 · Arena drop-off | 75.48, 59.16 | 63.73, 40.84 | 21.76 m |

- Gate pins follow the same road frames as the portals. Travel poses stay at their validated approach points.
- The guide draws the 31.03 m pedestrian section of Arena East using the road surface builder's midpoint rule. The north and east drive around DTAR remains open to vehicles.
- DTAR uses the hall, west porch and side exit supports. Block L shares its floor pieces with the building and shows the stair and ramp approaches. Five bay numbers follow the sign positions in order from the courts to CITC.

## Rendering checks

Use the full graphics tier. Switch to 2126 and inspect the ground beside
Block L's western steps. Stones should touch the surface and paper should
follow the slope. The placement pass samples the support field at startup
and rejects discontinuities. It does not run in the frame loop.

At Gate 1, enable evening light and turn slowly over the puddle. The former
50 ms minimum interval (120 ms during era changes) could hold a stale view
across several display frames. Motion and era changes now refresh the
projected view every rendered frame. Animated blossoms at the entrance
also trigger updates while standing still. Static views elsewhere can
reuse the previous reflection for up to 90 ms. Each refresh costs a second
scene draw, so actual frame rates depend on the GPU.

Run `node --test test/ground-reflection-guide.test.mjs test/guide-paths.test.mjs`
for the geometry and update cadence checks. Run `npm test` for the full suite.
