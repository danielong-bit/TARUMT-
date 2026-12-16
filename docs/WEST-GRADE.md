# Red Bricks garden, Block G · Setapak

This is a playable **interpretation** of the historical garden below Red
Bricks. The two stair flights, central landing and sheltered court are based
on the university-linked panoramas. The terrain drop, number of risers, ramp,
southern threshold, wall layout and route to H are game design choices.
They are not current accessibility or route guidance.

## Plan and height references

* TAR UMT, Kuala Lumpur Main Campus map, revision 27 July 2026, page 1.
  SHA-256 of the supplied map:
  d4f6e2b31e245b97e5217b707bdc03bf9e4a9056f3de5c05348c02a3949c6c4a.
  With the existing 1,900-pixel diagram registration, world (x,z) is
  0.34 × (pixelX − 725, pixelY − 625). G is at (182,606) on the diagram,
  or (−184.62,−6.46). Gate 3 is to its northwest; DK1/2 are to the east,
  H/CPUS to the southeast. DK rows from north to south are 6/7, 5/8, 2/3,
  and 1/4. Diagram distances are not surveyed distances.
* [TAR UMT DSA food and beverage](https://www.tarc.edu.my/dsa/food-and-beverage/)
  and its [Red Bricks reference](https://www.tarc.edu.my/files/dsa/85E6AB1D-E151-444B-A06F-6F46C999A4E5.jpg)
  distinguish the Block G cafeteria from today's Yum Yum at Block L.
  The separately listed historical “Yum Yum Park” garden is near Block G;
  it is **not** a second copy of the Block L cafeteria.
* The georeferenced base uses Ho & Hengl, [GEDTM30 v1.2](https://doi.org/10.5069/G9BV7DT1),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modified by
  registration, smoothing, resampling and scaling. See also the
  [dataset record](https://portal.opentopography.org/datasetMetadata?otCollectionID=OT.082025.4326.1).
  Cross-checks against the garden and cafeteria panorama positions suggest a
  rise toward G, about 2.4 m after smoothing. A 30 m terrain grid cannot
  recover a particular tread, exact threshold, railing or doorway. The
  campus model's plan-control credits are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
  [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
* [Gate 3 identification](https://www.tarc.edu.my/dsa/secutiry-services/),
  [covered approach](https://www.tarc.edu.my/news/highlights/highlights-news/covered-walkway-links-tar-umt-to-lrt-station/)
  and [conference directions](https://www.crowdos.cn/GPC2025/transportation.html)
  support the Melati connection. They do not establish an extra staircase
  at the gate, so none was added by this module.

## Panoramas reviewed

These links are visual references only, checked 13 December 2026. Views
are from the university's [KL tour](https://www.tarc.edu.my/kl/) and its
connected Google Maps panoramas, credited in the viewer to Yik Sheng Lee.
No photos, panorama tiles, copied models or remote fetches are in this module.

1. [University garden entry](https://www.tarc.edu.my/kl/virtual-tour/yum-yum-park/):
   [close stair view](https://www.google.com/maps/@3.2157122,101.7254372,0a,22.1y,37.89h,94.35t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDcz8eBkAE!2e10?source=apiv3).
   Two straight flights are separated by a longer level landing. Pale metal
   balusters, cream concrete and stacked green vent blocks are visible.
   The lower flight is partially screened; an exact count is not established.
   A direct alignment with the current cafeteria entrance is an inference.
2. [Wider garden view](https://www.google.com/maps/@3.2157122,101.7254372,0a,76y,34.41h,84.64t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDcz8eBkAE!2e10?source=apiv3)
   and [opposite view](https://www.google.com/maps/@3.2157122,101.7254372,0a,76y,190.58h,88.65t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDcz8eBkAE!2e10?source=apiv3):
   raised tiled pavilion with dark splayed posts and terracotta hip roof;
   stone table with orange crossed feet and round stools, palms, gravel,
   globe light and green/yellow bin.
3. [University Red Bricks entry](https://www.tarc.edu.my/kl/virtual-tour/the-red-bricks-cafeteria-canteen-1/):
   [looking out toward the DK area](https://www.google.com/maps/@3.2160883,101.7255207,0a,76y,38.47h,95.7t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDE8Ovm-wE!2e10?source=apiv3)
   and [reciprocal view](https://www.google.com/maps/@3.2160249,101.7259879,0a,76y,265.1h,88.42t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDE8OvmPQ!2e10?source=apiv3).
   Paired rectangular paving slabs follow a bank, not a stair across
   the canteen seating aisle. The same paving motif is reused in the game.
4. [DK quadrangle detail](https://www.google.com/maps/@3.2160249,101.7259879,0a,22.1y,345.29h,87.09t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDE8OvmPQ!2e10?source=apiv3):
   external stair and raised doorway beside a lower door, blue trim and
   pale rail. A viewpoint label does not identify an individual doorway.
   No new lecture-hall entrance or claimed interior is introduced here.

## How the game route works

The one cut is x = [−193,−180], z = [10.5,24]. Positive z points south.
All west batches and supports share the Block G site's rigid grade offset;
the source stores only **local** y values. The finished top level in the
tested late build was −1.0184, the garden −2.2384. These will both move if
the pad changes. The stair head, two seven-tread runs, midpoint and garden
produce eight **rises** per flight (the landing ends each run). A 1.46-unit
middle landing separates the flights. All physical surfaces agree with the
height solver, with small cosmetic trim above them.

Walk south out of Red Bricks. Use the steps straight ahead, or the separate
slope on the east side. From the bottom, turn west onto the raised shelter,
continue south through the opening toward H, or turn back up the ramp.
The lower opening closes if the outside terrain stops matching the sill.
The east side intentionally has no opening. See data/west-route.json for
replay positions, tolerances and support IDs.

## Integration

Copy both west modules into the existing V7 src directory. They depend on
that game's teaching-courts workshop, fixtures and height model. Register
installWestGrade(T,api) once after campusZones is created and before
configureCampusCuts. Prepend its returned zones to campusZones. Keep the
West Garden · prefix pinned at the exported WEST_GRADE_ANCHOR during
gradeLegacyScene. Apply the same gradeAnchor to supports. For QA and fast
travel use the explicit WEST_DESTINATION.id; ground is intentionally absent
in the terrace. The older h-far camera at (−182.76,18.74) is now on
west-g-garden.

With the matching V7 test fixtures present, run
`node --test test/west-grade.test.mjs`. The optional offline smoke test
requires Playwright and a Chromium path in WEST_CHROME, a QA-packed game
HTML in WEST_HTML, and an output directory. It verifies gameplay geometry
rather than an end-user device or an exact surveyed reconstruction.

