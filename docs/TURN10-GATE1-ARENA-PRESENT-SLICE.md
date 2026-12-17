# TAR UMT 2026 · Gate 1 to Arena exterior

Approved scope: keep V11, the existing first-person view and one short
Present walk. No campus expansion, Arena interior, altered access rules,
global weather/postprocessing, new character model, or public deployment.
This is an independent approximation, not official wayfinding.

## Reference and mismatches

- [Gate 1 ground photo, Aiweny, June 2026](https://commons.wikimedia.org/wiki/File:260630_-_Main_Entrance.jpg):
  dark elliptical canopy, central booth, paired open lanes, and pointed caps on
  the stowed side grilles. The embedded gate already had both grilles.
  Reuse the 24 existing top-node positions for understated steel caps.
  Keep the gate mesh, booth, lane opening, and colliders as before.
- [Arena aerial, Aiweny](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg):
  same apron and gate/side-by-side relationship. Commons labels June 30,
  original EXIF reads March 6, 2026; do not assume a shared capture date.
  Exact curb heights, pedestrian permissions and measurements are unverified.
- The existing Gate 1 transverse road had six long triangles. The grade
  pass sampled only their corners, so western terrain heights pulled the
  asphalt down through the flat gate approach. At gate-local (0,30),
  pavement was about 0.884 model units below the player's flat support;
  the locked baseline shows road paint and reflections stranded over grass.
  Subdivide the original boundary into conforming strips and let the existing
  grade function do the work. Do not widen it, move any marks, alter terrain,
  or change collision. This repair is shared; no change to the 2126 look.
- [Arena exterior](https://www.pamawards.org.my/projects/tar-umt-arena):
  real column, vine curtains, brick screen, canopy and lettering are already
  modeled. Only tone down the existing sign plinth and give its drop-off
  canopy lenses their own warm finish in Present. No new point lights or
  new canopy geometry. At blend 1 the previous plinth color and unlit
  lenses return. No claimed measured facade rebuild.

## Reproduction and acceptance

Open the offline HTML and click **Enter Gate 1**, then walk normally.
At 3.12 game units/s the first ten walking seconds reach beyond the gate
canopy; Arena is the exterior to look toward. Do not call it a ten-second
walk to Bayu Walk: the full existing path is about 33 simulated seconds.
The third comparison pose is the existing Arena Entrance map view, not a
hidden teleport along the ten-second route. Compare the three Present
frames with matched desktop settings and the same player eye-height,
FOV, position and orientation. Preserve the 2126 look and unaltered map
endpoints.
