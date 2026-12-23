# Registration audit: playable campus against the supplied KL campus map
22 December 2026 · Baseline values **before** alignment changes in this pass.

**Source.** TAR UMT `KLCampusMap (2).pdf`, supplied by the user, p. 1, 1496 × 963 PDF points, file metadata modified 27 July 2026. Numbers in “PDF shape” are PyMuPDF `page.get_drawings()` sequence numbers; Arena uses `get_image_info()` image number 3. Each coordinate is the center of the fill bounding box (union if multiple shapes). This is a schematic, not a surveyed plan. No heights, authoritative GPS or road clearances are derived here.

**Registration.** Using the top-left PDF coordinate convention, `diagram = pdfXY * 1900/1496` on **both** axes. Equivalently, an 1800-pixel-wide render maps back using `*1900/1800`. The existing `mapRoad` then gives `X = (diagramX-725)*0.34`, `Z = (diagramY-625)*0.34`. This recovers five independent controls (SA, SC, SD, SE, SF) to <0.05 display pixel each; a free scalar fit gave a nominal drawing width of 1899.97. Centers from the distant hostel corroborate this fit. There is **no** evidence of an overall origin shift or second rotation. The 0.559-rad Gate 1 turn is local to its driveway. This shows the campus shares the same underlying schematic geometry in these regions, not that map editions, every footprint or every camera-derived measurement are identical.

**Sources in game.** `src/campus-packs/campus-road-plan.mjs`, `src/world.mjs`, `src/south-courts.mjs`, `src/sports-plan.mjs`, `src/campus-library.mjs`, `src/teaching-courts/index.mjs`, `src/campus-packs/{pool-layout,infill-east,infill-surround}.mjs`. Coordinate columns are diagram units (right, down); **gap** is the Euclidean distance in game units, never a claim about real-world metres.

| Landmark | PDF shape | PDF → diagram | Baseline game → diagram | Gap | Interpretation |
|---|---|---:|---:|---:|---|
| West full basketball | 97 | 532.5, 824.0 | 535.0, 824.0 | 0.84 | footprint center, comparable |
| North volleyball | 835 | 576.0, 778.7 | 576.0, 773.0 | 1.94 | footprint center, comparable |
| South volleyball | 829 | 576.0, 839.6 | 576.0, 836.0 | 1.21 | footprint center, comparable |
| 3×3 basketball | 841 | 528.0, 877.8 | 527.0, 874.0 | 1.33 | footprint center, comparable |
| Full basketball by Gate 1 | 863 | 622.0, 793.8 | 608.9, 797.6 | 4.67 | paint center; actual branded court/shelter has a photo-fit offset |
| SA | 32 | 1614.4, 602.2 | 1614.4, 602.2 | 0.01 | footprint center; registration control |
| SB | 36,38 | 1521.2, 575.6 | 1521.7, 575.4 | 0.19 | two-piece roof vs model center |
| SC | 30 | 1563.1, 482.2 | 1563.1, 482.1 | 0.01 | footprint center; registration control |
| SD | 40 | 1678.5, 469.2 | 1678.5, 469.2 | 0.01 | footprint center; registration control |
| SE | 41 | 1711.8, 507.9 | 1711.7, 507.9 | 0.02 | footprint center; registration control |
| SF | 42 | 1760.8, 548.7 | 1760.8, 548.7 | 0.01 | footprint center; registration control |
| SG | 34 | 1716.9, 600.8 | 1711.0, 602.0 | 2.03 | irregular outline vs simplified model; not grounds to move in isolation |
| Arena | image 3 | 724.8, 626.4 | 725.0, 625.0 | 0.48 | center of official illustrated track image vs model ring center; not a measured roof/heading |
| Main Library | 340,343,346,349,352 | 568.3, 414.8 | 567.0, 413.0 | 0.77 | compound bounds vs library-kit origin |
| Block L / Yum Yum | 163,165,167 | 566.4, 611.0 | 568.0, 616.0 | 1.78 | compound bounds vs landmark, not entrance |
| Rimba | 493 | 392.5, 657.6 | 396.0, 659.0 | 1.28 | official outlined place symbol vs landmark; no stair/fan alignment in PDF |
| DTAR | 373 | 879.0, 553.4 | 876.0, 552.0 | 1.13 | main roof center vs hall modeling origin |
| Sports Complex / UA | 58,60 | 945.5, 286.6 | 947.0, 285.0 | 0.75 | main roof + southeast annex bounds vs model base |
| Swimming pool, main | 65 | 930.8, 347.5 | 931.0, 355.0 | 2.55 | actual main basin center; footprint length compressed in game |
| Swimming pool, learner | 66 | 898.9, 372.7 | 900.8, 369.8 | 1.19 | actual smaller west basin center; parking is not a basin |
| Club House, west wing | 68 | 919.5, 407.7 | 909.5, 409.0 | 3.41 | west wing only vs actual bld(); east wing 67 is by Heritage Kitchen |
| Hostel, central building | 211 | 1476.8, 244.5 | 1476.8, 245.1 | 0.19 | central building only, not entire estate |
| Gate 1 | 760 | 690.2, 796.4 | 669.0, 782.0 | 8.71 | text center vs physical gate; difference is NOT a relocation measurement |
| Gate 2 / CITC | 757 | 455.0, 1029.7 | 452.6, 1019.8 | 3.46 | text center vs physical gate; junction district only |
| Gate 3 / Red Bricks | 763 | 90.5, 553.2 | 98.0, 554.0 | 2.57 | text center vs physical gate; junction district only |
| Hostel wing 1 | 213 | 1342.5, 238.1 | 1342.5, 241.0 | 1.00 | repeated residential roof vs game housing kit |
| Hostel wing 2 | 215 | 1621.3, 238.1 | 1621.3, 238.0 | 0.02 | repeated residential roof vs game housing kit |
| Hostel wing 3 | 229 | 1342.5, 295.0 | 1342.5, 295.1 | 0.02 | repeated residential roof vs game housing kit |
| Hostel wing 4 | 225 | 1420.5, 295.0 | 1420.5, 295.1 | 0.01 | repeated residential roof vs game housing kit |
| Hostel wing 5 | 221 | 1533.1, 295.0 | 1533.0, 295.1 | 0.01 | repeated residential roof vs game housing kit |
| Hostel wing 6 | 217 | 1621.3, 295.0 | 1621.3, 295.1 | 0.00 | repeated residential roof vs game housing kit |
| Hostel wing 7 | 209 | 1342.5, 352.0 | 1342.5, 352.1 | 0.02 | repeated residential roof vs game housing kit |
| Hostel wing 8 | 227 | 1420.5, 352.0 | 1420.5, 352.1 | 0.02 | repeated residential roof vs game housing kit |
| Hostel wing 9 | 223 | 1533.1, 352.0 | 1533.0, 352.1 | 0.01 | repeated residential roof vs game housing kit |
| Hostel wing 10 | 219 | 1621.3, 352.0 | 1621.3, 352.1 | 0.01 | repeated residential roof vs game housing kit |

**Decisions.** Use official court-center relationships to set individual pads, markings and labels together, while keeping protected Gate 1 access and its court approach connected; never translate the entire south district. The full court by Gate 1 is not the west 3×3 court. Use functional access spawns for travel, not text or roof midpoints. The main and learner pools are distinct, with the smaller one southwest of the main basin; their liners, water, deck, diving/parking divider and floor openings must be updated together if a physical change is justified. The sports-complex outline includes a southeast appendage. Existing photo-based openings/gate access should not be replaced with the outlines of schematic symbols. The PDF depicts Rimba as a named square, not a measured staircase, nor does it establish any terrace elevation. Gate 1/2/3 on this sheet are text labels, not surveyed pins: their gap column is shown specifically to prevent treating label displacement as a defect. Arena's artistic tilt and the irregular SG shell are not proof a whole connected building should rotate.
