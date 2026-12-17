# TAR UMT KL · East Campus SE approach (E2)

## Verified in the model, not a claim about the real campus

The main SE004 breezeway approach already crosses the space between
the building plinth and the existing model-to-SE shaded walkway. The
current solver can walk it, but the video geometry changes from finished
paving to bare turf/terrain before reaching the entrance. At the centre,
the slab front at local V 5.725 and walk boundary near V 8.637 left
approximately 2.912 game units of that gap. An actual-triangle test at
three lateral positions failed on the old source.

Finish just the existing line with cement in the original East walkway
batch, staying inside the footprint between the current slab and court
walk. Match the actual long edge and the angled end cap (including
their sample vertices); derive geometry from the existing campus grade,
not a plane extending from the building. Preserve the approach end,
doors, city terrain, roofs, hour/era styling, steering and physics
surfaces. No change to AABB, teleport positions or support IDs, and no
assumption about the real step count at this entrance. The minor SC
paver seam, the still-open interior floor/feet alignment at SC/SE and
the real Gate 8 public pedestrian route are separate work.

The model test checks two-way movement and ray support at three normal
standing lanes with 603 contacts per detail tier. Existing room,
stair, guide-return and gate routes stay under regression coverage.
