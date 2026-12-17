# TAR UMT KL · TBR, Jalan Malinja junction (G1)

## Reproduced defect and correction

At the code-built Jalan Tumbuhan × Jalan Malinja junction the eight closed
background houses had roof and wall meshes, but only the roadside retaining
wall had collision. Approaching house 1 from its open rear, the prior
mover let the player reach 0.080 game units from its centre, passing the
rear wall at 2.75. The same occurred with all eight houses. Fit each
collider to its original 4.13 × 5.50 body and 0.328 rad local yaw, not the
roof or the surrounding verge. Keep all geometry, elevations, teleports,
era layers and modeled public sidewalks unchanged. The test must fail on
the old source and pass with wall contact and free retreat in both tiers.

## What the street references actually place

The existing [May 2024 junction panorama](https://www.google.com/maps/@?api=1&map_action=pano&pano=FWfr1BG2_aSxl9REIiHwWg&heading=59&pitch=-8.75&fov=75)
is the Jalan Tumbuhan starting view, not the commercial row. The table is
the current mapping of place pins, not surveyed entrances. Projected
local (r,s) uses [the recorded campus affine](map-evidence/anchor-datum.json)
then the existing Malinja road frame once, no additional campus yaw.
These points are beyond the calibration hull; only their ordering and
incompatibility with the current modeled segment are used.

| Place pin, Jalan Malinja 2 | Longitude / latitude | Local r / s | Evidence |
|---|---|---|---|
| [Foon Lok, #23](https://www.google.com/maps?cid=8991095526495615702) | 101.7283729 / 3.2127357 | 21.6 / 91.4 | Aug 2025 listing photo shows 歡樂茶室, number 23 and open food counter |
| [Redsea TBR, #21](https://www.google.com/maps?cid=2549984976762837773) | 101.7284394 / 3.2127123 | 23.5 / 95.0 | Jul 2026 branch photo shows a raised terrace and a laundry bay between Redsea and Mixue |
| [Mixue, #17](https://www.google.com/maps?cid=11565279388206735062) | 101.7285104 / 3.2126818 | 25.3 / 99.1 | [May 2024 panorama](https://www.google.com/maps/@?api=1&map_action=pano&pano=s-FISUJLwPjy_-6uALXGZg&heading=29.46&pitch=-8.27&fov=75): tiled stairs, rail and shared raised plinth, not level with street |
| [Former Ah Seng, #7](https://www.google.com/maps?cid=8974036425195896421) | 101.7287997 / 3.2124859 | 29.9 / 118.8 | Historical listing; storefront imagery disagrees, current tenant unresolved |
| [TARCian Kitchen, #1](https://www.google.com/maps?cid=9402599859459473844) | 101.7289770 / 3.2123833 | 33.4 / 130.2 | Apr 2025 photo shows 好好味 signage at the listing; tenant/sign relationship unresolved |

The currently checked playable Malinja 2 footways reach about station 71,
with centres around r ±5.65. The registered store pins lie on a different,
more southeasterly continuation. Keep all five off the existing residential
meshes. To extend the scene, locate the road curve and raised shoplot
plinth independently from the actual imagery and road alignment; the
listed addresses alone cannot place individual entrance stairs or doors.

Independent check: the [OSM Jalan Malinja 2 centreline](https://www.openstreetmap.org/way/241417051)
starts from the Gate 2 side near 3.2135994, 101.7270211 and curves east
through 276 m. Taking the nearest point on that polyline puts
#23 / #21 / #17 / #7 / #1 at stations 181.9 / 189.6 / 198.1 / 236.6 /
259.3 m. All five pins are northeast of that line at 22.5–25.4 m. The
perpendicular distance is not a frontage setback, road width or proof of
a direct walking link; service strips and parking may intervene.

The shop pins are 4.5–8.0 m from the closer
[OSM service loop](https://www.openstreetmap.org/way/608801735).
The loop joins the road at mapped nodes
[5767195108](https://www.openstreetmap.org/node/5767195108) and
[5767195101](https://www.openstreetmap.org/node/5767195101).
[Adjacent May 2024 views at #19](https://www.google.com/maps/@?api=1&map_action=pano&pano=s-FISUJLwPjy_-6uALXGZg&heading=300&pitch=2&fov=75)
and [#21](https://www.google.com/maps/@?api=1&map_action=pano&pano=Oet4mLQvL3UHxx2uxBYQ7A&heading=300&pitch=2&fov=75)
show the raised plinth on the northeast side, individual stairs and a
lower opposite verge. Neither proves the mouths’ present-day paving or
grade. Some projected pins also exceed the existing playable far bound
(Z=196), so a full branch needs separate boundary and terrain validation,
not a few pasted storefronts near the junction.

Independent integrated mover: sixteen rear approaches in each quality
tier, baseline 16/16 penetrations and corrected 0/16. After contact, all
16 retreats succeeded. All ten directions on the five existing route
lines held with 18,526 movement commands per tier.

### Additional game-side contact correction

The nine static roadside vehicles were level at the grade under their
centre even on the sloping rendered road. The 36 tire contacts per tier
previously ranged from 0.197 units under asphalt to 0.100 above it.
Sample the actual local asphalt at the tire centres once during construction;
fit vehicle pitch, roll and a small vertical offset to those four heights.
The measured residual is under 0.0021 units, with the same vehicle meshes,
location, yaw and collision footprints. No new vehicles or claim about
real-world parking positions.

Candidate for a later structural package, not implemented: the mapped
main-road curve departs the current straight centre around local s≈55
(near model match at geographic station ~102.2 m), with a 3.05-unit
centre difference by local s=71. The projected service loop mouth is
near X/Z (−26.36, 202.26), outside the current world far bound; the
other approach is near (14.34, 226.17). These projections are outside
survey control and only constrain a future curve/extent study.
