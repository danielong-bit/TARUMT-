# 25 December — verified aerial architecture details
Scope: existing overview representation only, no campus placement, route, terrain, collision or walking model alterations. Baseline H b4df7aa.

## CITC glass roof and photovoltaic banks
Evidence:
- [Official TAR UC prospectus, printed p.35 / PDF p.37](https://www.tarc.edu.my/files/admissions/D64FBD4E-ADAA-4875-B4EF-680E5D226339.pdf#page=37): directly inspected archival image of the central glazed curved atrium roof and façade. Photo date not stated; not a 2026 survey.
- [Official sustainability energy efficiency](https://sustainability.tarc.edu.my/actions-initiatives/energy-efficiency): confirms CITC has photovoltaic systems (operating November 2024), not actual count or roof layout.
- [Official KL campus map](https://www.tarc.edu.my/kl/KLCampusMap.pdf): location by Gate 2, not precise skylight or panels.
- Existing walking CITC already renders a glazed atrium; previously overview incorrectly replaced the entire roof with 120 opaque PV boxes. Preserve the roof envelope, existing walking interior and map orientation.

Change: overview only, install glass strip aligned to existing walking atrium, with inferred curved transparent appearance and existing roof palette, surrounding 58 simplified solar panels (not surveyed count). No location or grade edits. The existing wing and glass footprint are inherited model values, not physical survey measurements.

Actual QA WebGL matched render proof (normal full, not fast; existing local report screenshot from rendered game):
- Two exact native camera poses, Gate2 oblique and steeper overview; matrices match, both actual screenshots visibly show the glass roof.
- PV120→58, actual merged glass triangles0→264.
- Hashes of all 10,125 other boxes /508 local boxes, all 44,330 nonroof facets and actual terrain/texture bytes match exactly. Gate 2/CITC teleport data unchanged.
- Rendered differences are intended around roof; moving traffic may vary outside locked pose. The measured structural hashes, not arbitrary total screenshot pixels, establish nonroof invariance.
- All native images and detailed raw proof retained for delivery.

## Arena aerial vine curtain identity
- [The Edge's Nov 30–Dec 6 2026 issue photo](https://theedgemalaysia.com/node/827489) directly inspected: four stacked tiers of deep hanging green curtains between bare structural columns.
- [Wikimedia actual Arena aerial photograph](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg) (stated June 2026, EXIF March 2026): corroborates the pattern. Both date indications are 2026; precise plant counts not established.
- Existing walking Arena already contains 204 primary curtain panels over four levels. The simplified aerial geometry previously showed narrow .36m strips instead. No secondary roof or duplicated structure needed.

Overview change only: replace old 320 decorative horizontal quads (640 triangles) with the 204 existing walking curtain positions (408 triangles) mapped to equivalent aerial space. All 204×4 corner positions match existing model within 2.1e-6 game units. Same existing merged facet mesh, colors drawn from walking vines, no extra draw call or shadow; walking model retained.

Actual curtain-only QA before/after (CITC fix present on both sides), two south/west native rendered screenshot pairs with identical exact poses and renderer matrices. Old640→0 / fresh0→408 triangles, exact same 10,183 static box instances and 44,304 unaffected facets byte hashes; unchanged mesh count, shadow casting, grade and gate/roof teleports, zero console errors. All four native screenshots inspected: deep vertical green curtain tiers now recognizable while the roof and column structure remain. The overview remains intentionally simplified at distant scale (not individual textured leaves); walking geometry retains the detailed foliage texture. Do not claim complete photographic or geographic accuracy.
