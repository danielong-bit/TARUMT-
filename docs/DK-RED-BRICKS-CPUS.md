# West walk · DK, Red Bricks and Block H

**In the game:** From the walkway between DK 1 and DK 2, turn south beside
the open east edge of Red Bricks. Stay outside the dining hall. The pale
paired slabs curve gently into the existing descending walk; at the end
follow the left-hand arcade into the Block H court. The cafeteria, garden
stairs, return ramp and other exits have not been moved.

**Evidence and limits:** The supplied 27 July 2026 TAR UMT KL plan (page 1,
1,900-pixel normalization, SHA-256 in WEST-GRADE.md) shows a continuous
dotted path along the east side of G from the DK walk to H. The previous
surface stopped at the cafeteria's east door and resumed at the south
diagonal. The inserted 2.52-unit link uses diagram points (213,600),
(213,637), (210,656), tucking both ends under the adjoining paving. The
paired rectangular slab treatment borrows the motif seen near the
canteen–DK bank, documented in [WEST-GRADE.md](WEST-GRADE.md) §3. The
exact bend, grade, slab pattern and width here are fitted for gameplay,
not measured. This is not a new route through the lower garden, an
accessibility claim or real-world wayfinding. No new interior is inferred.

**Regression:** Run `node --test test/red-bricks-spine.test.mjs`. The test
uses independent plan landmarks, actual graded sidewalk triangles, terrain,
road footsteps and the player's mover in both detail modes. It walks
north and south on the centreline and two lateral tracks. A bare lawn can
pass collision-only checks; the downward rays and concrete contact checks
must also pass.
