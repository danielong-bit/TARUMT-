# Next campus reference audit (read-only), 25 Dec 2026 MYT

Source inspected: HEAD `adf4c65`, including current source where relevant. This is a short evidence and discrepancy report, **not a release claim, new geographic registration, or runtime test**. No application changes and no new GPU capture were made during the ongoing flight QA. Exact values below are in the established game X/Z frame, not a real-world land survey.

## A. CITC / Gate 2: aerial placement ignores the verified existing correction

**High confidence (cross-representation defect).** The owner provided a specific May 2024 Jalan Malinja Street View arrival, near 3.2136638 N, 101.7270889 E: [owner's reference](https://maps.app.goo.gl/cwq6Rgowvo2sndNN9). The earlier measured-in-game correction is documented in `docs/CITC-STREETVIEW-WALK.md`, V32. The reference showed the CITC canopy behind the separate Gate 2 road-facing guard canopy; the owner specifically said CITC should sit farther back. The [official master plan, p.1](https://www.tarc.edu.my/kl/KLCampusMap.pdf) independently establishes CITC immediately west of Gate 2 and distinct from the numbered internal shuttle bays. This master map was directly reopened visually. The shortened Street View URL could not be viewed through this turn's web tool. A public HTTP redirect confirmed the panorama ID XDnsj043wzhSd2w2BsDNCQ and those coordinates, but the linked thumbnail returned HTTP 403. Thus the precise street photograph is a **prior recorded owner correction**, not newly re-inspected footage.

The walking world already implements the correction through `src/citc-setback.mjs`:

- `CITC_ORIGINAL = [-123.42, 122.74]`.
- `CITC_SETBACK = {x:-5.6,z:-2.4}`; `citcInset(x,z)` gives the corrected anchor `[-129.02,120.34]`.
- `src/campus-packs/campus-arrivals.mjs:17` applies this once to the entire walking arrival block when enabled. `src/main.mjs:1368` applies it to walking-map CITC landmarks, and `test/citc-setback.test.mjs` confirms that the structure/supports/walking arrivals move together.
- But `src/overview/plan.mjs:89–91,111` still uses the old simplified CITC wing centers and label position; it does not import or invoke `citcInset`. Since the aerial main wing center was 1.08 m west and 3.94 m north of the original anchor, the same fixed transform should preserve its own approximate local offset rather than forcing its center onto the new walking entrance.

| Aerial object | Current X,Z | Existing setback applied once |
|---|---:|---:|
| Main simplified roof / wing | −124.50, 118.80 | −130.10, 116.40 |
| North wing | −122.70, 105.80 | −128.30, 103.40 |
| South wing | −122.70, 132.10 | −128.30, 129.70 |
| CITC aerial label / focus | −124.50, 118.80 | −130.10, 116.40 |

**Minimal next fix:** use original `citcInset` for the three aerial wing centers and associated pin in `campusPlan`, consistently with the existing high-relief walking version. Reuse that helper; no new datum, new footprint dimensions, gate move, road reshaping or changes to the working mover. Regression assert all three wings and pin share the original transform. Compare same camera aerial and walking approach screenshots after the current release is frozen.

**Unknown:** actual precise facade offset, roof outline, grade and source date beyond May 2024 remain unmeasured. The V32 displacement is a previously accepted game fit to the owner's comparison, not a surveyed distance. CITC's official long name is **Communication & Information Technology Centre**, as printed on the official map; correcting the alternative English search alias is a low-risk optional text-only tidy, not a physical change.

## B. Gate 3 → Taman Melati covered walkway: duplicate support row in aerial model

**High confidence in the photographed section and present-view mismatch.** Actual first-party photograph: [TAR UMT covered walkway exterior](https://www.tarc.edu.my/files/tarc/543496D2-CA2A-4B01-9631-567D789FBBD1.jpeg), published with the [university news article, May 21, 2025](https://www.tarumt.edu.my/news.jsp?cat_id=56EBCDAD-D3D4-4D3B-8AC4-44CAF115AE1E&fmenuid=63470210-0077-4156-8326-47DE252878A7&news_id=D19B9AF0-8BD4-4F7C-B6D5-3B78E8F51B14). Direct image visually opened in this turn. It shows a grey corrugated steel canopy, its upright dark posts along the fence side only, an unblocked opposite roof edge overlooking a grass verge and parked cars, exposed rectangular underside light fixtures, wire fence and concrete paving. The article reports that the walkway entered use in November 2024 and launched on 9 April 2025.

`src/melati.mjs:10–25` already models the roof band width 3.62 (local offset +.10), top/base band height 2.815, and a **single post row** at local lateral −1.49, approximately 4.1 game m pitch, in segments with columns (indices 3 onward). It keeps the opposite edge open. However aerial `src/overview/perimeter.mjs:123–145` places posts at local lateral ±1.34 (both sides), including at the final bend and endpoint; its two-sided ridge layout peaks at 3.10 and drops to 2.84 at ±1.53. This double-row silhouette disagrees with the actual photographed section and the walking kit. The current aerial footpath intentionally opens at a public road crossing (x between −233.6 and −245.5); keep that opening.

**Minimal next fix:** use the walking-kit cantilever cross-section and same fence-side upright row for the already modeled/verified columned segment, with the current aerial path orientation checked for lateral-sign convention. Preserve the existing path, terrain, supported/unsupported segments, collision, path width, open road crossing and the overall art style. Do not add a second post row simply to support an aesthetic gable. Add a regression comparing post row count/offsets across both representations; retain actual first-person geometry.

**Unknown:** the photo's exact location along the 350 m real-world corridor is not georegistered to a game segment. Roof-top ridge or drainage detail, exact panel dimensions and whether all sections share this cantilever structure are not proven. Do not reinterpret every roof based on one underside photo or extend the real corridor to 350 game units; the existing game explicitly compresses this route.

## C. Gate 3 covered walkway: installed night luminaires are not powered as individual fixtures

**Verified fact and limited source-level defect.** The same [May 21, 2025 university news article](https://www.tarumt.edu.my/news.jsp?cat_id=56EBCDAD-D3D4-4D3B-8AC4-44CAF115AE1E&fmenuid=63470210-0077-4156-8326-47DE252878A7&news_id=D19B9AF0-8BD4-4F7C-B6D5-3B78E8F51B14) states that solar panels supply the walkway lights at night. The actual daytime photo above visibly shows rectangular lenses beneath the beams and the cabling/steel assembly.

`src/melati.mjs:8,24` already models each light housing plus lens (the 0.98 × 0.025 × 0.13 game-unit underside piece). It uses material `mat("off-white fixture","#bbbdb0")`; `src/main.mjs:324–343` creates that as ordinary non-emissive standard material. No dedicated Melati fixture power state or rooftop panel mesh is registered in that kit. **This does not establish that the entire current route is dark:** `src/campus-evening.mjs` can provide generic route-wide illumination through its sampled atlas; the rain-dusk local light field is deliberately bounded (existing dusk test). The specific deficiency is that the actual visible luminaires lack a fixture-local emissive/powered present-era state.

**Minimal next fix:** retain housings/locations and add a unique fixture-local, batched, night-driven lens glow to the present era, off by day and unpowered after abandonment, without unbounded PointLights or extending global V11 dusk effects. Reuse existing light-mode state and test isolation/performance. Optional documented rooftop solar panels only after a reference establishes placement/angle; current article confirms their existence but the underside photo does not reveal their positioning. Match day/night camera screenshots, not merely a material assertion.

## Not proposed for this pass

- Rimba / Block C–Yum Yum user correction: `docs/RIMBA-ROADSIDE-PHOTO-2026-12-22.md` already records and implements the one shared tall red crossing roof, not two unrelated roofs. `src/yum-rimba-crossing.mjs` implements that continuous high portion. No further changes to stairs, ground heights, crossing geometry or parking footprints are verified from a newly opened reference. The aerial overview may still omit this canopy, but an independent reverse-photo recheck was unavailable this pass; keep it as a follow-up rather than invent roof or elevation.
- Gate 8 is officially an East-to-West access control in the [DSA security table](https://www.tarc.edu.my/dsa/personal-safety/security-services/) but the July 2026 campus PDF does not print its gate label. No physical coordinates, gate hardware or direction of travel established here; preserve until a specific current photograph/floorplan is available.
