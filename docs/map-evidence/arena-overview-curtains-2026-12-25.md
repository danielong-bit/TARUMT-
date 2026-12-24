# Arena facade: maintained vine curtains in the aerial overview

**Verified visual evidence:** The Edge Malaysia, issue Nov 30–Dec 6 2026,
[article by the architect/interview](https://theedgemalaysia.com/node/827489),
[the actual facade photograph](https://assets.theedgemarkets.com/TEPEA_92n94_GEA_TAR-UMT_XH_TEM1655_thumb_theedgemalaysia.jpg)
shows four tiers of discrete deep hanging creeper curtains between tall
concrete columns, not thin continuous green bands. Independently visible
in [Aiweny's Arena aerial photo](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg)
(description dates it 30 June 2026; EXIF dates it 6 March 2026).
Both dates are in 2026; the date conflict is not resolved. These photographs
support the facade treatment only, not a measured plant count or placement.
No reference photos are bundled or redistributed.

**Confirmed code mismatch:** Overview previously drew five continuous green
strips (320 quads, height .36 model units) on the cream balcony rails. The
current walking Arena already contains four levels of actual maintained
vine planes, with a specific 51-bay mask at each level. Source: arena.mjs,
sports-plan.mjs, main.mjs Arena grade pad. The overview and walking Arena
are both centered on world (0,0), with exactly the same oval X/Z path and
grade root. SKY.heights are walking slab tops (.16 above the source balcony
row origin). The 204 primary panel centers are the existing walking model's
radius 26.62 + .19 along the outward normal = 26.81, local y
7.151 / 10.371 / 13.591 / 16.811 (world y adds campusProfile(0,0),
currently 0.7873546159640364). Their width is 2.44 or 2.82, height 2.42;
the 13 omitted station indices on each row are preserved. Exact model
coordinates are not survey measurements.

**Scoped change:** Replace only the decorative continuous green band with
one distant-view facet per primary vine plane, using four existing walking
vine palette swatches. Existing cream balcony rails, columns, roof, roads,
landmarks, walking geometry, walls, paths, collision and lighting are
untouched. The second close-up textured plane is intentionally not duplicated;
the 204 facets enter the pre-existing merged overview geometry, adding no
mesh, material, draw call or shadow caster. This reduces decorative greenery
from 640 triangles to 408 triangles. The silhouette and palette are a distant
LOD representation, not individual leaf reproduction. No fabricated facade
structures, changed terrain or new plant survey.

**Validation:** overview-arena-curtains.test.mjs compares every emitted corner
to the actual generated walking mesh's primary quad in graded world
coordinates. Native browser matched-camera acceptance remains required.
