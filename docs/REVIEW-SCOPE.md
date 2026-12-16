# V7 review scope and reconstruction notes

The review is an offline, independently rebuilt representation of the Kuala Lumpur campus, not an official guide or surveyed map. The July 2026 campus map establishes relative location; public photography and virtual tours establish visible elements; a coarse elevation grid establishes hills and valleys. Playable stairs, ramps, lighting and routes are authored to join those sources. They do not certify measurements or accessibility in the physical campus.

- **Present** is a daytime campus. **Aftermath** is fictional and uses a local dusk field by Gate 1–Bayu. It does not turn the entire campus to night.
- Gate 1 and Bayu use local baked illumination in addition to realtime lights. The C++ bake was rebuilt for the V7 local geometry and the separate higher Bayu walking level. It uses fixed seeds, a triangle BVH, 768 launches per texel or lobe and up to five diffuse bounces. It is not browser path tracing and its floor chart is not a campus-wide, survey-matched lightmap. Public photos inform design; none is projected as a gameplay background.
- The Map is a schematic for gameplay. The **Teleport** buttons use validated in-game arrival platforms; they are not physical directions, rules or access guarantees. **Return to last spot** restores the earlier place.
- Arena L6 has an accessible model of the Sky Field via an in-game stair route, not a claim about real visitor access. Archival CITC interiors are based on public references; current furniture and internal layout may differ. The Gate 2 neighborhood shows representative house fronts only. Not every building, classroom or upper floor is open; closed doors are intentional.
- Phones and tablets use lighter optics and geometry. They retain the same walkable routes and both timelines. Performance varies by device; browser emulation is not a physical-device benchmark.
- No video, repository push or public deployment is part of this review.

The desktop pause panel also offers opt-in **Detailed clouds** when the full
WebGL film pipeline is supported. Both modes render the same real campus
geometry, sky horizon and sun. Simpler hardware, touch mode and reduced
motion keep the normal sky. No photos or external runtime assets are loaded.
