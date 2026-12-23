# East Campus relative placement: July KL campus map checked 22 December 2026

Source: user-supplied official `KLCampusMap (2).pdf`, single vector page, 1496 × 963 PDF points, 27 July 2026; [TAR UMT KL campus map](https://www.tarc.edu.my/kl/KLCampusMap.pdf). Compare vector outlines rather than label centers. In this part of the diagram a PDF point maps to 1900/1496 game diagram pixels on both axes; existing `mapRoad` then converts using (pixel − [725,625]) × .34. These are **diagram registration errors** only, not measured distances to the real buildings. No extra Gate 1 rotation, scene origin or geodetic adjustment.

| Landmark | What is supported by the plan + existing scene | Action |
|---|---|---|
| SA (FAFB) | Southern part of east loop, east of SB; center agrees to 0.02 scene units. | Keep. |
| SB (CPSR) | Center agrees to 0.19 units. PDF uses two joined shapes; west face projects outward while east volume ends short at both ends. Original renderer drew one rectangle. | Correct upper shell, roof silhouette and selectable outline. Retain ground enclosure, grade and tested covered approach. |
| SC (Casuarina Café) | Northern interior of the loop, west of SD, north of SB; center agrees to 0.01 units. | Keep. |
| SD–SE | Parallel diagonal blocks; SE offset to the right and below SD; center differences ~0.01 and 0.03 units. | Keep. Do not align to a grid. |
| SF | Compact block towards eastern curve; center residual ~0.01 units. | Keep. |
| SG | Bent chain southeast of SA/SE, southwest of SF. The model already uses four joined segments rather than a single angled rectangle. | Keep. Neither the PDF bounds center nor the label is a student entrance. |
| Gate 6 / VTAR / Gate 7 | Gate 6 by western frontage is distinct from Gate 7 at the external East Campus entrance. The latter is east of VTAR and southwest of the SA–SG cluster; the existing road entrance and photo-evidenced VTAR frontage preserve this ordering. | Keep routes and frontage. No pin was moved to match a label, no claim made for VTAR's entire rear mass. |
| Hostel / Gate 5 | On the northern side above the East Campus loop, separate from SA–SG. The modeled ten residential wings and longer center building agree with the group diagram; Gate 5 comes in from its western side. | Keep. An overview doesn't locate individual doors or establish gradients. |

SB is a plan-view correction, not an interior reconstruction. Its nine outline vertices come from the union of the two actual PDF paths. Independent registration checks compare PDF points to mesh-local points through the existing transform. Extending the **ground** wall to the outer drawing boundary was tested and rejected: it blocked the existing reversible SA→court→SB route. The PDF doesn't distinguish roof overhang from ground wall. Ground geometry remains as before; no changes to the street or guide route. The roof slopes/upper elevations retain the existing design assumptions, not surveyed floor data.

The dedicated test checks the nine breaks and triangulated top surface and safeguards the original ground wall. East/hostel/VTAR headless Three.js checks exercise Full/Lite geometry, returns, clearances and the established route. This is not a new first-person visual or terrain-elevation survey.
