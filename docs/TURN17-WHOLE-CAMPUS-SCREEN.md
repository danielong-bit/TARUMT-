# Whole-campus route screening

This checks the game model. It does not certify that the local campus
measurements, access controls, room names, parking rules or travel directions
are real-world wayfinding.

## Automated generated-surface scan

Run `node scripts/road-ground-audit.mjs map-surface-audit.json` after installing the
project's dependencies. It scans the actual generated Full and Lite road
and path triangles against the rendered grade mesh, at the center and two
near-edge lanes at up to 1.25 model units apart. This excludes facade, rail,
and third-party-authored path overlays; a culled generated layer is not a
hole by itself. Main route checks additionally exercise visible local meshes
and real movement. Mobile emulation is out of scope.

- 57 generated road/walk corridors in each tier, 11,724 samples per tier.
- 108 flags per tier were no intersection with the generated surface layer:
  80 Yum lane, 18 DK-to-C, 5 Rimba, 4 Block C west, 1 Gate 1 to Library.
  These coincide with local replacement floors and decks or with an authored
  retaining/railing edge. Keep the individual layer difference separate from
  a claim that the route itself is missing.
- No sampled generated surface showed a road-height mismatch beyond .07,
  terrain piercing it by more than .05, or separation greater than .19 using
  the screening thresholds. This does not clear the thin legacy portico
  side gap, which is handled in the separate local ground-contact tests.
- Known next check: the small amount of turf showing through a narrow west
  side decorative tile at Block B. This is outside the main walk centerline.

## Evidence order for the real campus

- Gate 1 vs Arena Gate 1 are distinct; public KL162 is not the university
  shuttle's internal Bus Stop 4. The older 3.21522 N,101.72924 E coordinate
  is a bus platform pin, not an arch center or survey point. Preserve the
  existing scene datum until coordinate sources are reconciled. [Gate list](https://www.tarc.edu.my/dsa/secutiry-services/).
- Arena: facade, parking, side entrance, paired escalators and rooftop
  are visible in public shots. The [escalator preview](https://www.youtube.com/watch?v=4zL6FRYAX_Y&t=86s)
  does not establish the upper landing floor number or that the escalators
  run to L6. The lift shows those floors separately.
- Yum Yum and Red Bricks are separate buildings; [university directory](https://www.tarc.edu.my/dsa/food-and-beverage/).
  Separate model descents and dining-floor route checks are not measurement
  evidence for the actual step count or slope.
- Rimba: central stair and green tiers visible, southwest side ramp
  photo-supported but exact grade and post clearance not established.
- [Library](https://library.tarc.edu.my/services-facilities/facilities):
  entry i CHILL and several floor assignments are documented; several
  upper level routes remain unmodeled, and a playable ground floor doesn't
  imply whole-building touring.
- [DTAR](https://www.tarc.edu.my/kl/virtual-tour/university-college-hall/):
  level immediate entrance landing visible, outer stair count not surveyed.
- [Taman Melati connector](https://www.youtube.com/watch?v=Iv79DDSPnfk&t=11s)
  is Gate 3/Red Bricks context, not Gate 1. [TBR near Gate 2](https://www.tarc.edu.my/dsa/accommodation.jsp?campus=KL)
  is separate. Do not duplicate nearby shopfronts or assume each stair.
- East Campus: Gate 7 is covered independently, Gate 8 arrangement is
  unverified/unmodeled; do not count it as a playable connection.

## Follow-up measurements on existing authored geometry

- Exact Full/Lite triangle rechecks covered DK→C 18/18, Block C west 4/4,
  Rimba 5/5, and Yum-lane 80/80 via their authored paved floors. The one
  road sample left is on the modeled retaining fence/setback, not in
  the vehicle lane. Old guide samples inside rail/closed floor bounds are
  not instructions to remove those barriers.
- East Campus Casuarina entrance: floor/finish panels are separated by
  .02–.06 model units across three sample lanes; underlying terrain and
  mover remain continuous through it (9,012 samples both tiers/directions).
  Treat as an appearance seam rather than a broken route.
- Block B: tiny terrain bleed on the decorative west tile by the wall,
  worst sampled intrusion .0085 game units in Full; the main aisle was
  clear. Preserve landscaping and known rise/run if fitting it later.
- In the [Prasarana government GTFS feed](https://developer.data.gov.my/realtime-api/gtfs-static.en)
  there are separate KL162 (1003846) and KL163 (1003847) platform records.
  The map fixes do not relocate either public stop based on the school
  label alone.
- Full assembled CPU fixture: all 41 registered map arrivals have an
  available supporting surface, take a forward stride, and Return to the
  exact prior modeled position using the actual map travel logic.
- Block L → C at about (−68.02,3.02): mover changes from the ceramic
  platform to lower ground by .132 model units; visible pavement changes
  about .041. Rimba ramp centre (−104.91,4.10) similarly transitions
  .112 in the mover versus .066 visually. Both round trips remain open
  with no horizontal drift, but deserve local threshold fixes. No real-world
  stair or grade dimensions are inferred from these measurements.
- Full assembled CPU mover: 118/118 unique authored round trips completed
  (257,250 increments) plus 41 teleport and Return cycles. This is route
  coverage, not an eye-level review of every building, roof or private room.
