# Arena inner service lane: ground contact audit

The campus owner pointed to the apparent detached road in the preceding
locked comparison and clarified that the inside car lane is straight. This
concerns the road by Arena, not the outer Jalan Malinja bend or KL162.

## Before editing

- The visual complaint reproduces in the same Gate 1–Arena/portico comparison view
  (desktop eye at x=34.8, z=45.6, looking toward x=29, z=39). Near x=28–33,
  z=31–33, camera rays hit both the legacy Arena side-road material and
  the street-plan's generated inner road, over 16 game units from the
  public Malinja centerline.
- The thin legacy portico asphalt had no closed roadbed edges. The measured
  0.071–0.136 game-unit gap includes the rendered terrain setback; without
  side faces it reads as an open crack. The eastern edge at the nearby
  modeled court transition was also vertically pulled away from the main
  lane, giving the asphalt an artificial twist. This is not proof of the
  real road's slope.
- Treat the owner's straight-line observation as a local plan cue. Do not
  straighten the public bend, infer a level slope, or modify the DEM or
  whole combined campus grade. Preserve open lane ends and terrain outside
  the affected frontage. Verify the independent ground under actual
  triangles in both quality tiers.

Independent rendered mesh sweep: 1,033 differential road/terrain samples in
each tier. Worst open (without a sidewall) offset was .135 in Lite and .126
in Full. These are model units, not real-world stall or grade data.
The rear screen silhouette also combines two different features: the narrow
north–south `east-gate-volley` pedestrian path (which is not a street), and
an overextended dark legacy apron. Keep the pedestrian link; do not make it a
second car ramp or remove it to make the car lane look straighter.

## Scoped correction

The local portico apron now stops before the footpath/hillside. Asphalt side
faces reach .24 below its top so the observed .07–.14-unit thin-slot is filled.
The portico markings and curbs are supported by their pavement. The terminal
inner-drive reach runs straight between two unchanged model anchors (local
misplaced kink removed; no new route). Preserve the separate footpath and the
outer road/stop; no terrain source or existing collider is moved by these edits.
The remaining local bank grades are model estimates, not by themselves proof
of a flat or correctly surveyed real lane.
