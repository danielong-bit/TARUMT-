# V20: Faster stable frames and more forgiving flight
No deletions of routes, maps, walking, the two eras, offline support, or assets.

- **Steady era:** Previous renderer re-applied opacity/depth-write to every
  era material each rendered frame. Now exact unchanged blend values do zero
  material writes after first application. Fades, reverse transitions and
  phase-specific transparencies still update with the exact blend weight.
- **Avoid repeated work:** Cache the landing label's ground height once for
  display only; actual landing still uses live support / collider checks.
  Flight text updates at about 12 Hz and projected pin position only when it
  changes more than 0.35 px. Nothing reduces the frame rate by design.
- **Flight feel:** W points at the pad from the default roof view. Speed
  progressively slows over the last ~9 game units. An early Q near the edge
  can carry for up to 160 ms (simulation time) into the actual landing area.
  The buffer never enlarges the pad, passes through geometry, or lands without
  clearance. A confirmed landing suppresses transient prompts after 3.5 s.
  Pausing clears held velocities and buffered controls.
- **Good fit:** Input buffering (analogous to coyote time), useful immediate
  flight cues by stage, drag-to-look fallback, non-vacuous tests of changing
  materials and rejected landings, and liveness checks on pause, touchdown,
  follow-on walking and opening the map.
- **Not a fit here:** Freezing the world or introducing flashing impact frames
  to an exploratory flight; optimistically claiming touchdown before collision
  commits it; distributed consistency guarantees for a single offline player.
- **Scope:** No claim of 100x end-to-end speed or a half-codebase deletion.
  Stable material assignments were removed, not existing scene features.
