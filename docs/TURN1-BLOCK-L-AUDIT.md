# TAR UMT KL · Turn 1: coordinates and Block L approach

Scope: Step 0 and Work Package A Part 1 only. Inspected a fresh clean checkout of
`main` at `30c60b0`. No reset, global grade or lighting work. All distances and
heights measured inside the game are model units unless marked geographic.

## Coordinate mismatch report (before any mesh decision)

`GATE_DATUM` is indeed `[-19.04, 53.38]`. In
[`gate-alignment.mjs`](../src/gate-alignment.mjs), the 0.559 rad yaw belongs to
the skewed Gate 1 driveway's **local** `gatePoint` transform. It is not the
WGS84 registration of the whole campus. Current
[`anchor-datum.json`](map-evidence/anchor-datum.json) gives the campus-wide
affine, including scale and a translation, for model row vectors `[x,z]` to
local `[east,south]` metres. For offsets relative to Gate 1 the translation
cancels: solve `[dx,dz] × F[0:2] = [east,south]` and add `GATE_DATUM`
once. No second rotation or origin. Origin and every supplied pair round-trip
within 6 × 10⁻¹⁴ m of floating-point error. This is numerical precision only.
The calibration's held-out median error is 7.49 m.

The supplied geographic Gate 1 longitude is about 110 m east of the
registration's approximate Gate 1 reference (3.2152282, 101.7282529).
They are not interchangeable, and the registered reference is not an entrance
survey either. The current [official Prasarana GTFS](https://api.data.gov.my/gtfs-static/prasarana?category=rapid-bus-kl) places transit stop 1003846, KL162 UTAR MAIN GATE on Jalan Malinja, about 4.91 m from the supplied coordinate. The [OSM KL162 platform](https://www.openstreetmap.org/node/9465569674/history/5) is only ~0.67 m away; the recorded origin is effectively the transit platform. The Gate 4 (+91, +36) offset also matches the adjacent [Pintu 4 vehicle stop position](https://www.openstreetmap.org/node/10941441826/history/4) to roughly 1.03 m, not the gatehouse. Stop 1003489, UTAR PINTU 4, is also a road stop, not a gatehouse survey. For example, the OSM-derived Arena footprint is roughly
(−66, −95) m relative to the **supplied** lon/lat, which matches the listed
*Skyfield* offset better than the separate Arena-centre offset. DTAR
(+34, −134) and TTSS (−343, +53) relative to that supplied lon/lat likewise
nearly match the brief. The residuals below flag mixed origins/anchor types,
not verified locations to move.

| Anchor checked | Input E/S m | Expected game X/Z | Actual game X/Z | Residual in m | Confidence / action |
|---|---:|---:|---:|---:|---|
| Gate 1 datum (not KL162 bus-stop pin) | 0, 0 | −19.04, 53.38 | −19.04, 53.38 | 0 | VERIFIED model origin; geographic/bus pin equivalence UNKNOWN; retain |
| Arena building centre | −36, −95 | −37.94, 2.81 | 0, 0 | 73.64 | VERIFIED model and mapped footprint; separate building vs pitch geocontrol UNKNOWN; retain |
| Arena Skyfield pitch centre (not teleport) | −66, −95 | −53.44, 2.79 | 0, 0 | 103.59 | VERIFIED model centre shares Arena horizontal coordinates; precise physical centre UNKNOWN; retain |
| DTAR hall footprint centre | +32, −134 | −2.92, −17.89 | 50.66, −24.82 marker; 51.34, −24.82 mesh anchor | 104.60 / 105.91 | VERIFIED relative to supplied geographic origin ≈ (+34, −134); mixed-origin residual, retain |
| Gate 4 road-plan entrance, not CECE centre | +91, +36 | 28.09, 72.60 | 94.86, 66.98 | 129.72 | VERIFIED game gate and campus map relation; exact surveyed point UNKNOWN; retain |
| TTSS footprint centre, not door | −345, +54 | −197.14, 81.86 | −149.60, 76.50 marker; −150.62, 76.16 mesh anchor | 92.63 / 90.75 | VERIFIED west of Gate 1, beyond courts near CITC/Gate 2; mixed-origin residual, retain |

## Block L Part 1 — what is known

- **VERIFIED plan:** [July 2026 TAR UMT campus map, p. 1](https://www.tarc.edu.my/kl/KLCampusMap.pdf)
  matches the registered PDF hash. L is between C and Arena, south of M, across
  from the courts. Rimba is by B/C; DTAR is beyond the Arena / L area. Numbered
  stops 1–5 form a group on the courts/TTSS side; the Arena-side Wangsa Maju
  stop is separately labelled. The [December timetable, p. 1](https://www.tarc.edu.my/files/dsa/8D597F86-5692-4D4E-B077-A36DD09B4A98.pdf#page=1) confirms separate routes from those two stops. Exact stop 4 pin, current pedestrian turns
  and any connection to KL162 are **UNKNOWN**. Official
  [Security Services](https://www.tarc.edu.my/dsa/secutiry-services/) lists
  separate main and Arena Gate 1 rules effective 17 March 2026; gate behavior
  is outside this package.
- **VERIFIED building identity and foyer type:** the
  [DSA dining directory](https://www.tarc.edu.my/dsa/food-and-beverage/) identifies
  Yum Yum in Block L; the [December 2025 campus entrance record](https://sustainability.tarc.edu.my/actions-initiatives/waste-management)
  and [December 2026 bulletin](https://www.tarc.edu.my/bulletin.jsp?msgid=B2B51754-10B6-41E8-8656-66A6F0AB3EC2)
  establish a covered, open court-side foyer, not a closed glass dining room.
  The [Yum Yum Park tour](https://www.tarc.edu.my/kl/virtual-tour/yum-yum-park/)
  has a separate map/panorama pin and is not a mandatory approach waypoint
  or evidence for the Block L stairs.
- **INFERRED placement:** the [registered L pedestrian lines](map-evidence/block-l.json)
  and [Block L evidence log](BLOCK-L-REFERENCES.md) support the crossing and
  three-way connectivity, not an exact surveyed entrance. Map pin
  `[-53.38,-3.06]`, footprint/build anchor `[-49.75,6.16]` and foyer arrival
  `[-42.48,17.45]` serve different purposes. Gate datum to map pin is 124.76 m
  straight-line in the registration; 126 m **walking distance from KL162**
  is not verified. The independent Gate1 and L map anchors in the registration are about 104 m apart; GTFS KL162 to the registered L footprint is approximately 181 m straight, and to the Maps dining pin approximately 174 m. These are different endpoints. Do not move a building to make those numbers equal.
- **VERIFIED user walkthrough / INFERRED geometry:** the Gate 1 road crossing
  descends to the café / shop, then via the restaurant frontage to dining.
  The separate straight stair reaches the round dining area without an
  uphill turnback. The source already represents those separately. The
  existing east landing goes from +0.332 to −0.718 game units. Seven risers
  of 0.150 and the 2.43-unit sloping approach are game geometry only; the
  modeled sloping approach is not a verified accessible route. The west
  stairs toward C have two flights and a landing, while the lawn flight is
  a separate approach. Current riser counts, tread widths and heights
  cannot be inferred from the old Street View or single front-facing photo.
- **Rimba/DTAR boundaries:** the [existing Rimba route](YUM-YUM-TO-RIMBA.md)
  goes via C's public outside corridor; this does not prove a direct
  Block L→DTAR shortcut or shared floor. A current continuous walk from the
  Block L crossing to both stair feet, showing stair heads and landings,
  is the best remaining reference. A dated approach photo with a marked
  stop or an official plan would resolve Stop 4. No unavailable continuous
  footage is represented as viewed. The [2026 Arena aerial](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg) shows separate high Arena-side and narrower court-side shelters; trees obscure the latter’s endpoints. Flag the court-side connection for future field evidence; no new zebra, roof, or shortcut in this package.

## Confirmed game defect (pre-change)

The east recessed apron is cut from Z −13.47 to +20.44, but the existing
roadside return is open at both ends and its retaining edge stops at +19.80.
Three horizontal rays at Y −0.42 on the lower side miss the rendered
retaining surface; the central section hits it. This leaves the edge of
the fitted terrain visibly open between the upper paving and lower foyer.
It is a model closure problem, not evidence of a different real-world stair
or doorway. Close only the exposed cut faces, following the existing grade
and existing curb material. A narrow band at X −41.87 currently allows a ~0.243-unit descent over either end that exceeds the reverse step-up limit. Bind collision only to the high portion of each new physical return, keep the low end open. Keep the entrances, main floor, support IDs,
stairs and teleports where they are.

## What changed, and what did not

- The two little exposed ends now taper to the existing grade; thin caps meet
  the existing paving. The missing east-side continuation is closed with the
  existing curb finish. The high portions stop the one-way drop in both
  directions; the west part stays open. No terrain datum, stair count, tread
  or landing, walkSupport, room, stall, furniture, era asset, or teleport was
  changed. No changes to V11 sky, lighting, wetness, materials, fog or grading.
- New regression probes use real Block L meshes at both ends, check that
  the retaining stops are symmetric, and check the open west control and
  roadside walk. On the original code the rendered north-return check fails
  for Full and Lite. Independent probes of the final fix: 366 / 366
  face intersections and 1,362 bidirectional movement attempts per tier,
  with no asymmetric crossing; 7,686 extension-collider samples per tier
  (zero leaked). These numbers measure the game, not the real campus.
- The browser replay now finds the actual “Enter Gate 1” button by its
  label. The old selector clicked Jalan Malinja; this was a QA entry
  mistake, not a change to production controls.
- **Remaining model offsets:** the separate west stair supports meet their
  landing surfaces. At the C crossing, the model can drop 0.132 from the
  tile support to shared ground while the first visible shoulder drops only
  about 0.041 (degrees of traversal remained within existing solver limits).
  The roadway paint/tile deck also normally rises above shared ground.
  Rimba's side ramp foot has a separate cross-slope mismatch of roughly
  0.111 at the centre and up to 0.206 in the checked offsets; modeled
  centreline traversal works, but neither joint should be reported as
  surveyed or within ±0.01. Defer a coordinated local mesh/support fit
  rather than shifting the seam to its next road/court joint.
- **Remaining real-world reference:** the official
  [campus tour around 01:35–01:40](https://www.youtube.com/watch?v=81mNaLHkjlg&t=95s)
  was checked through sampled YouTube preview frames: green amphitheatre,
  railing, lower shelter and slope, not an unbroken Block L route. The
  [student tour chapter around 02:35](https://youtu.be/DNgntYTA98E?t=155)
  showed presenter/cuts in preview frames, not the stair foot. Separate
  [OSM Arena building](https://www.openstreetmap.org/way/1030849204/history/8)
  and [roof pitch](https://www.openstreetmap.org/way/544117997/history/7)
  bounding-box centres recover the supplied geographic offsets relative
  to KL162, not to the driveway. Do not force their registered game model
  centres apart based on unlike anchor labels alone.
- No Part 2 work, no commit, no push.

## Build and regression results

On Node 24.24.0: targeted Block L, terrain-corridor, vertical-motion and
Yum/Rimba suites **26/26**; `npm test` **415/415**, no skips or failures.
`npm run build` and `npm run pack` passed. The normal packed output matches
`play/index.html` byte-for-byte (6,689,775 bytes, SHA-256
`cd3720d50445d91b7204626ade3c9085836b0bbd5061e73c3e229d1c8c1bc086`).
The production file embeds its resources and omits the QA hook. The build's
existing single-chunk size warning remains; no performance claim.
