# KL162 · the waiting-area fence stands on the soil

Physical comparison in the game: the five central square zinc fence posts behind the flared KL162 waiting apron had flat ends 0.168–0.202 game units above the rendered soil at their actual bottom corners. Because the posts sit beyond the paved edge, they are not raised on the apron: the gap is genuine in the modeled scene, not a material effect. In both draw profiles the footprint is outside the apron and over the existing terrain mesh.

This local V13 patch keeps the five tops, X/Z positions, yaw, fence rails and footprint fixed. It lengthens only each post's submerged end, sinking it slightly into the actual terrain. The bench, rain cover, bus stop, inner and outer roads, road grade, grass, colliders and all other landmarks are untouched. Existing imagery was not used to guess the posts' actual installation dimensions.

- Both new direct mesh-ray contact regressions fail without the patch and pass in Lite and Full with it. Actual post-to-soil contact is verified at the nine sampled locations on all five feet.
- Existing frontage / lighting-profile-independent walk checks stay green. The shelter's structural top joints and main post feet are already connected; the roof was not moved.
- No new game feature or movement behavior is claimed. Real-world heights remain unmeasured.
