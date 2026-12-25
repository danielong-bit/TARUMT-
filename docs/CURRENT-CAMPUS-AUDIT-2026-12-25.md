# 25 December current-campus official-grid audit
New actual 4-pass WebGL triangle/material census from exact published I d46bb36bb4415edc64b64b7dbb06e3c3ab915866, not a reuse of old V18 output. QA pack SHA 193b0ee345ba24bb1836e03b6fe7e34bf25c4bf5c314b48c132a250d96f2ff89. Checked-in official July 27 2026 schematic mask SHA 890ddd0a2102040527a40902a9de8236cff5c8e22e03d320c61d3caad0409364, original diagram evidence recorded at docs/map-evidence. No remasking, threshold change, or denominator substitution. Exact four 950×612 passes for raw/mask/land/infrastructure, 2,479 submitted meshes, 1,099 material signatures, 0 invalid mesh pixels across all passes.

| Metric | Archived V18 | Fresh I |
|---|---:|---:|
| Total grid cells | 247 | 247 |
| Eligible cells | 143 | 143 |
| At least 70% overlap | 116 | 116 |
| Partial/conflicting | 27 | 27 |
| No mapped feature | 96 | 96 |
| Symbol/context only | 8 | 8 |
| Matched samples | 128,409 / 153,627 | 128,408 / 153,627 |
| Overall sampled overlap | 83.58492% | 83.58427% |

All 247 exact cell classifications unchanged; one matching sample differs in G08, which remains passing. Terrain below official eligible sample positions 99.7%; 62/66 building groups physical-overlap, 4 partial; 11/14 official parking groups with dedicated full/partial surface, 3 not established; 8/9 court groups overlap, 1 partial. This is a schematic comparison, not a survey or proof of 1:1 building accuracy. Preserve the 27 actual partials; 20 internal, S03 mixed, F11/L11/F12/G12/G13 external context, B03 boundary-only (still retained in global denominator). Do not add buildings or roads merely to color a cell green. Current per-cell, per-feature and gap CSVs retained in docs/qa/current-campus-2026-12-25. Matched comparison image and raw render passes remain in the evidence delivery.

Current I camera, context and CITC/Arena overview changes preserve map classifications. The optional extended flight, if separately verified and released, changes only travel/controller/UI, not walking geometry or this reference data. Current complete grade/vehicle/route replay follows if time permits; this report does not claim every route or tire passed based on a top-down scan.

## K re-scan after the real DTAR south stair and Rimba overview repairs
K QA SHA256 4c1d8242ea853ca4955ecd774b2b88fe17750c2567cad77dfc0b03717f5c36db. New actual four-pass WebGL capture (2479 meshes, 1099 signatures, zero invalid IDs, unchanged original source mask). **Every one of the 247 current per-cell CSV records is field-for-field identical to I.** 116/143 eligible cells at least 70%; 27 partial; 96 no mapped feature; eight symbol/context. Matched 128,408/153,627 (83.58427%). No classification or threshold change. The Rimba fix is overview-only and the DTAR toe fix restores the existing smaller-scale grade, not the 2D building footprint. Full route replay now 872/872 and 192/192 named arrivals. This preserves the existing official-map limitations; the 27 partials remain on the ledger. Raw scans and K CSVs accompany the acceptance proof and are retained in docs/qa/verified-campus-2026-12-25.
