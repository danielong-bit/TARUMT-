# Foundation contact: eleven buildings

Several shells sat rigidly at the elevation at the centre of their footprint. On a slope the façade could appear to hang in the air on the downhill side. Sampling the movement height alone would not detect this: the player could walk normally underneath the apparent gap.

## What actually changed

* Changed three previously untreated shells (Block P, DK B, Club House) to use the existing hillside-shell implementation. It anchors the façade to the building, contours the paving collar at the perimeter, and extends a shallow retaining base below the lowest adjoining grade. No change to their roof shape, footprint, floor count, site position or horizontal collider.
* Added a local retaining plinth to the four existing skyline apartment buildings. Slab, windows and face trim share their building's original centre datum rather than grading each part independently; no new building or access corridor. Towers remain background scenery outside the north movement limit. No new tower collider or terrace/flattened terrain.
* The other four control buildings, M, N, V and DK A, were already seated, so their foundations did not change. This is a **game model** fit, not a measured claim about retaining structures on campus.

## Physical evidence

`node scripts/foundation-contact-audit.mjs` builds real geometry through `buildWorld`, grades it and reads each emitted shell/footing in world space. It samples actual generated terrain triangles, at ≤0.40 game-unit intervals plus corners around each footprint. Ground uses the same Full/Lite spacing (3.5/5), refinement bands and builder-collected cut lines; cut-outs are not treated as solids. The metric is the positive difference between underside of the visible shell/plinth and the rendered terrain. Maximum body-to-base separation is independently checked. On the small set of repaired foundations, the closest embed margin after repairs is 0.168 game units (Full); the min safety threshold in regression is 0.10.

| Building | Before: maximum amount floating, Full / Lite | After, Full / Lite |
|---|---:|---:|
| Block P | 1.2371 / 1.2379 | 0 / 0 |
| DK B | 0.6324 / 0.6300 | 0 / 0 |
| Club House | 0.1252 / 0.1316 | 0 / 0 |
| Skyline towers 1–4 (north, west to east ordering not implied) | 0.7635 / 0.7605; 0.4170 / 0.4177; 0.1483 / 0.1429; 0.4212 / 0.4175 | 0 / 0 for each |
| M, N, V, DK A | 0 / 0 | 0 / 0 |

Sample count: **1,974 per geometry tier**, 3,948 total. This is a gap/contact check, not a guarantee on every vertex, prop, terrain LOD, route or real-world elevation. The seven listed fixes keep the same site datum and movement/terrain system.

## Separate evidence for components other than foundations

The focused regression run passed 35/35 tests, including the new test above and existing coverage for the west canopy's 21 posts/roofs; northern facade/rim meshes; stair treads and landings along the West Garden; Main Library entry and forecourt; sports-pool entry/parking; east court grading and Fern House approaches, across supported geometry tiers. Those are representative checks, **not** a claim that every stair/structure is physically or visually accurate. Floating vegetation, unidentified decor, individual furniture, temporary shade structures and canopy-to-ground likeness on real campus were not audited by this foundation test.

### Second pass: retained educational and hostel wings

`node scripts/infill-base-audit.mjs` builds the actual instanced infill boxes and
campus ground triangles, including the same source terrain holes/refinements. It
matches 38 **closed** building footprints (16 teaching/CECE wings, 10 DK halls,
10 hostel wings, East SD/SF). Tests sample every ≤0.4 m around each nominal
outside wall, finding the lowest full-footprint emitted material: 5,422 samples
per tier, 10,844 total. Does not require the terrain to be level. Results are
model metres, not a physical elevation survey.

| Building | Max air before (Full / Lite) | After |
|---|---|---|
| CECE connecting wing | .683 / .686 | 0 / 0 |
| Hostel 1, 2 | .577 / .581; .686 / .686 | 0 / 0 |
| Hostel 3 | 1.296 / 1.293 | 0 / 0 |
| Hostel 6, 7 | .466 / .468; 1.247 / 1.237 | 0 / 0 |
| Hostel 8, 9, 10 | .127 / .121; .218 / .206; 1.060 / 1.064 | 0 / 0 |

Only the closed footprint gets a retained plinth; the slightly wider visible
walkway rim conforms to grade. No new collider, overall height, level or road
change. Two level hostel blocks get no new footing. East SD narrowly exceeded the 0.03 m acceptance limit (.0269 Full / .0371 Lite).
Extending **only the bottom** of its existing closed ground-floor wall by 0.08 m
left its top, exterior geometry and horizontal collision unchanged; its new gap
is zero both tiers. SF retained .023 m which is within the target. Deliberately excluded from this footprint
test: open passages and gardens in SA/SC/SE/SG, SB's irregular partial shell,
and Block Z/Fern's separate split terrace (they aren't solid rectangular
footprints); internal storeys, balconies, roofs and canopies cannot be counted
as floating bases. In total with the first audit: 49 closed structural
footprints, 14,792 perimeter samples over two render tiers, 17 corrected.

### Open and irregular structures, separate checks rather than rectangle claims

* `node scripts/open-structure-evidence.mjs` inspects actual occupied members,
  not a fabricated foundation through an arcade: SB's single lower enclosure
  (246 perimeter samples/tier), SG's four separately oriented lecture-hall
  sections (406/tier), and 29 East covered-link posts (232/tier). All 884
  points/tier had a physical receiving slab or terrain under the member, with
  zero positive gap (overlap with the actual receiving surface 0.039–0.138 m).
  This is member-to-slab contact, not a claim that every underlying terrace
  face was physically surveyed. No change warranted on those sampled members.
* Both Fernhouse wing aprons: existing dedicated Full/Lite test passed on 984
  actual ray hits, tread 0.03683–0.03958 above mover feet, and both public
  approach directions. SA, SC and SE: existing actual-mesh walk acceptance
  gave 5,002 samples/tier, matched walk-support error ≤0.00763 m, no head
  obstruction or sinks; 603 bidirectional SE breezeway contacts/tier. This
  checks traveled routes, not all walls or undercrofts. Ground survey heights,
  unsampled individual wall ends, inside supports and unseen foundations are
  unverified, not marked correct.
* Gate 2 left black strips along the photographed curb: matched fixed-eye
  render at (-92.6,135.3), yaw/pitch zero, shadows on/off. The dark patches
  remain; sample (65,555) at 1000×640 is RGB(3,5,9) in both. 12 camera
  rays identify the real alternating black/cream painted curb triangles of
  `campus-road-surfaces.mjs:edge`, with the interlocking apron/road behind
  them. This is not a terrain hole. No grade or palette change there.
