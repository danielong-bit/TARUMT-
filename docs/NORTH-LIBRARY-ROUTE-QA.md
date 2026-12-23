# Library forecourt → northern aprons: regression note

The north side of the Library stair is a stepped brick planter, not a passage. In the
packed V8 browser build the legacy north-apron fixtures stopped on the planter:
forward from (-31.707, -72.08) near Z −76.95; returning from the north near
Z −80.71. This happened in Full and Lite, present and after. It was missed by
the original north-apron isolated test because that test installs the infill,
not the Library.

The final north planter edge in `src/library-entry-grade.mjs` reaches X −31.92.
The old centreline at X −31.707 provided only 0.213 game units clearance for a
body radius of 0.31. The blocker is intentional and corresponds to a visible
planter. No collision, terrain, campus placement or game art was removed.

The two affected fixtures (`q-r-covered-through`, `hall-c-d`) now start at the
same Library arrival and walk 1.257 units out to the existing lower footway at
X −30.45. They follow the rounded `library-centre` path around the planter and
connect to their original northern endpoints. The ground-level guide route and
the actual production mesh were already correct; this is a QA itinerary fix, not
a claim of a newly opened gate or an on-site survey.

- Model check: `node --test test/library-through.test.mjs test/north-aprons.test.mjs`.
  Includes a negative control on the original blocked point plus outward and
  return walks with the real Library installed, in both render tiers.
- Full-campus browser comparison: `TAR_QA=1 npm run build && npm run pack`;
  point `scripts/campus-regression.cjs` at that QA HTML (not the production
  HTML). Set `PROOF_DIR` for JSON reports, `LITE=1` for the lower detail tier,
  and optionally `SHOTS=1` for fixed-camera evidence. Providing a prior same-tier
  report via `BASELINE` records new, retained, and resolved failure signatures.
