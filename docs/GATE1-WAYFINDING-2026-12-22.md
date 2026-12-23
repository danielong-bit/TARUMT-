# Gate 1: road-facing navy wayfinding board

**Scope.** One existing board on the west of the Gate 1 canopy, not a survey of the entire frontage. The bus stop, residences, entrance, collision, terrain, lighting and game datum were not repositioned.

**Observed.** Aiweny's [June 30, 2026 entrance photograph](https://commons.wikimedia.org/wiki/File:260630_-_Main_Entrance.jpg) shows a narrow navy board with two stacked direction panels, light lettering and a bent arrow on the lower panel. It is visible to the left of the red octagonal sign. The [November 24, 2023 photo](https://commons.wikimedia.org/wiki/File:TARUMT_main_gate_(231124).jpg) also shows a standing navy board with multiple light lines, but its small text cannot be read reliably in either picture. Neither photo fixes exact dimensions or absolute coordinates.

**Game mismatch.** The previous backing used `gx + boardX, gz + boardZ` and its detached lettering used only `boardX, boardZ`. At this gate pivot the planar delta was 56.67 game units, even after the rigid gate rotation. The backing was wider than tall. The corrected board attaches posts, portrait panel and two-tier print to a single group with one grade anchor. Its existing location and lower mounting edge are unchanged. Line groupings convey lettering at scene scale instead of claiming literal destination names. No reference photograph or third-party texture was bundled.

**Reproduce.** `node --test test/gate-frontage-board.test.mjs test/street-v3.test.mjs test/gate-transverse-grade.test.mjs test/gate-entry-edge.test.mjs test/gate-v2.test.mjs`. The regression builds the real gate assembly at its nonzero rotated datum and applies nonflat grading before checking the 0.002-game-unit print-to-plate clearance against its actual plate.

**Locked eye-level poses (present, daylight, 1280×720).** West: x −24.325371, z 63.409699, yaw 0.692529, pitch −0.015. Context: x −16.754252, z 70.233052, yaw 0.318581, pitch 0.08. A closer pose at x −27.315801, z 60.326303 was blocked by existing geometry and was not used. These are game coordinates, not geographic measurements.
