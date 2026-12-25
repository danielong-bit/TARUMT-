# Campus-wide walkthrough revalidation (06:04 MYT)

Exact Sprint 14 QA pack SHA `75134001f92dbbc452d34234ce4d2397157319af0cfc012a82a60b271117b90c`, original application source `fff0320afdaf38bd4b7dbe4a58d6554fe930f454`. Actual packaged Chromium game, normal first-person 1.68-game-unit eye height, original pose and support, 640×400 software renderer, separate fresh Lite and Full. QA deliberately positions at named arrivals; the following continuous movement is the real game mover without mid-route jumps.

| Evidence | Lite | Full |
|---|---:|---:|
| 24 named + 7 additional first-person viewpoints; 10 forward and 10 reverse movement steps per viewpoint | 31/31 | 31/31 |
| Three continuous Gate→Rimba/CITC, courts/bus and Library/east route fixtures, 11 rendered checkpoints | 11/11 | 11/11 |
| Continuous individual movement steps | 15,141 | 15,141 |
| Actual visual captures | 42 | 42 |
| Maximum movement drift across all sampled positions/routes | <7×10⁻¹² | <7×10⁻¹² |
| Maximum per-tested-step height variation | .130 | .130 |
| Browser/page errors | 0 | 0 |

Actual contact sheets reviewed: library entry, walking routes, canteens, gates, courts, arena, hostels and path/pool parking, including extended west/east street coverage. Render differences between tiers (wet reflection and lighting vs Lite) are expected; the proof is not a physical-device FPS benchmark or an exhaustive guarantee. One Arena-concourse eye pose has a conspicuously opaque near floor/wall in the capture; investigate the actual hit geometry before any adjustment, rather than inferring a float from the two-dimensional image. No site geometry was changed by this audit.

Separate deterministic source-emitted contact screens: 11 selected foundations, 1,974 perimeter samples per tier, no positive gaps (least embedded edge .168 game units Full/.1692 Lite). 38 infill footprints, 5,422 samples per tier, no unknowns, already documented SF .023 maximum gap within existing target. 24 authored motor road centrelines, 6,181 mathematical longitudinal samples, zero second-difference triage points above .055 game units after prior seam fixes. The latter is a mathematical screen, not a pavement survey or a claim that no bumps exist. Do not make unsourced real-world height changes based on it.

[Actual Lite report and image hashes](qa/SPRINT-CAMPUS-WIDE-LITE-14-2026-12-26.json) · [Actual Full report and image hashes](qa/SPRINT-CAMPUS-WIDE-FULL-14-2026-12-26.json) · [Source foundation/infill/road reports](qa/SPRINT-CAMPUS-WIDE-CONTACT-14-2026-12-26.json). Reproduce: `LITE=1 CONTINUOUS=1 PROOF_SHOTS=1 PROOF_WIDTH=640 PROOF_HEIGHT=400 node scripts/campus-first-person-proof.cjs QA.html` then LITE=0, serially; `node scripts/foundation-contact-audit.mjs`, `node scripts/infill-base-audit.mjs`, `node scripts/road-grade-screen.mjs`.
