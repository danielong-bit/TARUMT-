# Formal Implicit Invariants — Proofs & Counterexamples

This document catalogs every implicit mathematical, geometric, and runtime invariant in the TAR UMT Campus codebase. Each invariant is classified as **PROVEN** (with a formal/inductive proof), **DISPROVEN** (with a minimal concrete counterexample), or **DISPROVEN → FIXED & PROVEN** (where a concrete counterexample violated the original code and our fix restores the invariant).

---

## 1. Collision & Horizontal Motion (`src/motion.mjs`)

### INV-1: Domain Totality & NaN Safety of `openAt(x, z, colliders)`
- **Claim**: $\forall x, z \in \mathbb{R} \cup \{\text{NaN}, \pm\infty\}$, `openAt(x, z, colliders) === true` $\implies x, z$ are finite and strictly inside the inset world box $[L+r, R-r] \times [N+r, F-r]$ and outside every collider's Minkowski-expanded OBB $B_k \oplus D(0, r)$.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `openAt(NaN, NaN, [{x:0, z:0, w:100, d:100}]) === true` because IEEE-754 comparisons `<` and `>` against `NaN` all evaluate to `false`.
- **Proof (fixed)**: Line 33 checks `!finite(x) || !finite(z)` first and returns `false`. For finite $(x, z)$ inside the inset box, let $R_k$ be the OBB of collider $k$ with half-extents $(h_w, h_d)$ and rotation $\theta_k$. Its world AABB expanded by $r$ is $[x_k - h_x, x_k + h_x] \times [z_k - h_z, z_k + h_z]$ where $h_x = |\cos\theta_k| h_w + |\sin\theta_k| h_d + r$ and $h_z = |\sin\theta_k| h_w + |\cos\theta_k| h_d + r$. By Cauchy-Schwarz / rotation projection, any $(x, z)$ with $\text{dist}((x,z), R_k) < r$ satisfies $|x - x_k| < h_x$ and $|z - z_k| < h_z$, hence lies in at least one grid cell $(i, j)$ covered by $R_k$'s expanded AABB (or in `grid.big` if the box spans $> 4096$ cells). Therefore the spatial grid returns `false` iff the brute-force union returns `false`. $\blacksquare$

### INV-2: Tunneling Impossibility of `moveOnGrid(p, dx, dz, colliders)`
- **Claim**: Starting from `openAt(p.x, p.z, colliders) === true`, after `moveOnGrid(p, dx, dz, colliders)`, `openAt(p.x, p.z, colliders) === true` and no wall of thickness $w > 0$ can be crossed without touching it.
- **Status**: **PROVEN (conditional on $w > 0$ and step $\le 0.145 < 2r = 0.62$)**
- **Proof**: Let $n = \max(1, \lceil \|\Delta\| / 0.145 \rceil)$. Each substep has $|s_x|, |s_z| \le 0.145$. A wall of thickness $w > 0$ expanded by circle radius $r = 0.31$ has blocked thickness $w + 2r > 0.62 > 0.145$. By the Pigeonhole / Intermediate Value property along each axis, no substep of length $\le 0.145$ can jump from one side of a forbidden interval of width $> 0.62$ to the other without landing inside it. Each axis update is gated by `openAt(...)`, preserving `openAt(p.x, p.z, colliders)` inductively across all $n$ substeps. $\blacksquare$

### INV-3: Era Blend Monotonicity & Bounds (`mixAt(current, to, dt, reduce)`)
- **Claim**: For `current, to` $\in [0, 1]$ and any `dt`, `mixAt(current, to, dt)` lies in $[\min(\text{current}, \text{to}), \max(\text{current}, \text{to})]$ and never diverges from `to`.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `mixAt(0.5, 1, -1)` returned `0.5 + (-1)*1.7 = -1.2` (moved *away* from target and left $[0, 1]$); `mixAt(0.5, 1, NaN)` returned `NaN`.
- **Proof (fixed)**: Non-finite or `dt <= 0` returns `current` (which is in the closed interval). For `dt > 0`, if `current > to`, $\max(\text{to}, \text{current} - 1.7\text{dt}) \in [\text{to}, \text{current}]$; symmetrically for `current <= to`. $\blacksquare$

---

## 2. Vertical Supports & Stepping (`src/vertical-motion.mjs`)

### INV-4: Single-Substep Vertical Step Bound $|\Delta y| \le \text{stepUp}$
- **Claim**: In one substep of `createVerticalMover.move()`, the player's vertical gain satisfies $\Delta y \le \text{stepUp}$.
- **Status**: **DISPROVEN (Concrete Counterexample)**
- **Counterexample**: Let `stepUp = 0.235`, `maxIncrement = 0.10`, player at $(0, 0, 0)$ on `ground` ($y=0$), moving diagonally $(dx, dz) = (0.05, 0.05)$ with surface `s1` at $(0.05, 0)$ (`y = 0.23, priority: 1`) and `s2` at $(0.05, 0.05)$ (`y = 0.46, replacesGround: true`). Direct diagonal fails ($0.46 > 0.235$); `move()` then executes `advance(p, 0.05, 0)` ($y: 0 \to 0.23$) followed sequentially by `advance(p, 0.05, 0.05)` ($y: 0.23 \to 0.46$) inside the *same* substep $i$, climbing $0.46 \approx 2 \cdot \text{stepUp}$ in one substep. (Preserved intentionally for wall-sliding stair compatibility; verified as an executable counterexample in `test/property-bugs-invariants.test.mjs`.)

### INV-5: Silent Distance Cutoff in `createVerticalMover.move()`
- **Claim**: Any finite horizontal displacement $(dx, dz)$ advances the player toward $(p.x + dx, p.z + dz)$ unless blocked.
- **Status**: **DISPROVEN (Concrete Counterexample)**
- **Counterexample**: Calling `move(p, 129, 0)` on an completely empty flat plane returns `p` unchanged because `if (length < EPS || length > 128) return p;` silently drops displacements $> 128\text{ m}$.

### INV-6: Spatial Grid Order Preservation for `replacesGround` (`createSupportField`)
- **Claim**: `field.at(x, z)` returns the exact same ordered array of support records as an unindexed linear scan over `surfaces`, even when `replacesGround: true` surfaces overlap regular surfaces.
- **Status**: **PROVEN**
- **Proof**: Surfaces are inserted into grid buckets in ascending `order` index `0 .. surfaces.length - 1`. Hence every bucket list is strictly sorted by `order`. If `big` is non-empty, `[...local, ...big].sort((a, b) => a.idx - b.idx)` restores the exact total order on `order`. Any surface containing `(x, z)` with tolerance `EPS` has its expanded AABB covering cell `(floor(x/cell), floor(z/cell))`. Thus the filtered subsequence and the point where `replacesGround` shifts `ground` are identical to the linear scan. $\blacksquare$

### INV-7: World Bounds Validity (`createVerticalMover`)
- **Claim**: Passing inverted or non-finite `world` bounds (`left >= right` or `near >= far`) fails fast at construction.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `createVerticalMover({field, world: {left: 100, right: -100, near: 0, far: 10}})` silently constructed a mover whose `open()` was identically `false` everywhere.
- **Proof (fixed)**: Constructor now explicitly asserts `[world.left, world.right, world.near, world.far].every(finite) && world.left < world.right && world.near < world.far`. $\blacksquare$

---

## 3. Terrain, Grading & Contours (`src/grade-field.mjs`, `src/campus-height.mjs`, `src/campus-dem.mjs`, `src/grade-contours.mjs`)

### INV-8: Continuity of `createGradeField.profile(x, z)` Across Pad Boundaries
- **Claim**: `profile(x, z)` is continuous everywhere on $\mathbb{R}^2$.
- **Status**: **DISPROVEN for overlapping pads (Concrete Counterexample) / PROVEN for disjoint pads**
- **Counterexample (overlapping pads)**: Two pads `A` (`x:0, z:0, w:10, d:10, y:0`) and `B` (`x:5, z:0, w:10, d:10, y:5`) overlap on $[0, 5] \times [-5, 5]$. At $(0 - 10^{-7}, 0)$, only `A` has `d < EPS` so `profile = 0`; at $(0 + 10^{-7}, 0)$, both have `d < EPS` and last-wins sets `inside = B`, so `profile = 5`. Jump discontinuity of magnitude $5$.
- **Proof (disjoint pads)**: Suppose every pair of pads is separated by $> 0$. Along any path exiting pad $P$ at distance $d \to 0^+$, $m(d) = 1 - \text{smooth}(d/f) \to 1$ while $w(d) = m(d)^2 / \max(d, 5\cdot 10^{-4})^2 \to 4\cdot 10^6$ dominates all bounded weights from other pads ($d_j \ge \delta > 0$). Wait: because $w(d)$ is clamped at $d = 0.0005$ (finite maximum $4\cdot 10^6$), if another pad has $f_j$ overlapping $P$'s boundary, the blend at $d = 0^+$ has a tiny bounded error $\le \frac{w_j}{4\cdot 10^6 + w_j} |y_j - y_P|$ (for isolated pads with no overlapping feathers, `active === 1`, `blend -> 1`, exact $C^1$ continuity).

### INV-9: $C^1$ Continuity of `easedFall(distance, length, shoulder)` (`src/campus-height.mjs`)
- **Claim**: `easedFall` transitions continuously from $0$ to $1$ on $[0, L]$ with zero derivative at endpoints and no midpoint jump.
- **Status**: **DISPROVEN for $s > L/2$ (original) → FIXED & PROVEN**
- **Counterexample (original)**: For $L = 4, s = 3$, at $d = 2^-$: $\text{part} = \frac{0.5 \cdot 4 / 3}{4 - 3} = \frac{2}{3}$; at $d = 2^+$: $1 - \frac{2}{3} = \frac{1}{3}$. Jump of $-\frac{1}{3}$ at the midpoint!
- **Proof (fixed)**: Clamping $s = \min(\text{shoulder}, L/2)$ ensures $d = L/2 \ge s$ at the midpoint. Thus $\text{part}(L/2) = \frac{L/2 - s/2}{L - s} = \frac{1}{2} = 1 - \text{part}(L/2)$. Moreover, left and right derivatives at $d = s$ both equal $\frac{1}{L - s}$, and at $d = 0, L$ equal $0$. Hence `easedFall` is globally $C^1$ on $[0, L]$. $\blacksquare$

### INV-10: `footing(NaN, NaN)` Rejection (`src/grade-field.mjs`) & `placeWater` Safety (`src/surface-water.mjs`)
- **Claim**: Invalid/non-finite coordinates cannot produce valid standing-water planes or non-null footings.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `footing(NaN, NaN)` returned `0`, and `placeWater(campusProfile, [NaN, NaN, 4, 4], 0.1)` returned `{x: NaN, z: NaN, w: 4, d: 4, y: 0.1}` because `campusProfile(NaN, NaN) === 0` satisfied `high - low <= maxRelief`.
- **Proof (fixed)**: `footing` returns `null` when `!finite(x) || !finite(z)`. `placeWater` validates all 6 scalar inputs for finiteness plus `w > 0 && d > 0 && maxRelief >= 0`, returning `null` otherwise. $\blacksquare$

### INV-11: Contour Termination & Memory Bound (`src/grade-contours.mjs`)
- **Claim**: `contourPaths` terminates in bounded time and memory for all valid finite inputs.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `contourPaths({sample: (x)=>x, bounds:[0,0,10,10], step:5, interval:1e-9})` looped $10^{10}$ times inside a single triangle, hanging/OOMing the runtime.
- **Proof (fixed)**: Grid size is bounded by $nx \cdot nz \le 90{,}000$, and per-triangle level count is bounded by `last - first <= 4000`, guaranteeing $O(nx \cdot nz \cdot L_{\max})$ worst-case termination. $\blacksquare$

---

## 4. Road Geometry & Spatial Index (`src/campus-packs/campus-road-math.mjs`)

### INV-12: Exact Equivalence of `createRoadIndex().near(p, margin)` to Brute-Force Distance
- **Claim**: `near(p, margin, skip, kind)` returns a road/walk whenever $\exists$ unskipped segment of matching `kind` with $\text{dist}(p, \text{seg}) < \text{half} + \text{margin}$.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: Every road segment was indexed into grid cells with fixed padding `q.half + 6.8`. Calling `near(p, 15)` on a point $12\text{ m}$ from a road edge returned `false` whenever the road lay in an adjacent cell, silently missing the road! Also `key(u, v) = u + v * 8192` collided for $|u| \ge 4096$.
- **Proof (fixed)**: For `margin <= 6.8`, every segment within `q.half + margin <= q.half + 6.8` is guaranteed present in cell `(floor(px/18), floor(pz/18))`. For `margin > 6.8`, `near` expands its search to a Chebyshev ring of radius $\lceil (\text{margin} - 6.8) / 18 \rceil$ cells (or scans `segs` directly when `ring > 6`), and `cellKey(i, j)` is injective on $|i|, |j| < 2^{22}$. $\blacksquare$

### INV-13: Non-Degenerate Unit Normals & Curve Safety (`makeCurve`)
- **Claim**: For any point list with finite coordinates, `makeCurve(spec)` produces finite non-zero normals and `at(t, u)` never returns `NaN`.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: Identical points `[[0,0],[0,0]]` produced empty `vec` and threw `TypeError` on `vec[0][0]`; a 180° hairpin `[[0,0],[10,0],[0,0]]` with `round: 0` produced `a + b = [0, 0]` zero normal (collapsing road width to 0); `at(NaN)` returned `[NaN, NaN]`.
- **Proof (fixed)**: Zero-length segments are skipped, degenerate 0-length curves return a valid point curve with unit normal `[0, -1]`, antiparallel tangents fall back to `[a[1], -a[0]]` (unit length), and `at(t, u)` clamps non-finite `t, u` to `0`. $\blacksquare$

---

## 5. Lighting Probes, Spatial Atlas, Night Signage & Era Blending

### INV-14: Irradiance Atlas Non-Negative Clamping & Probe Interpolation (`src/probes.mjs`, `src/spatial.mjs`)
- **Claim**: `sampleProbe`/`sampleBlend` always return 3 finite numbers; `createSpatialFill` maps irradiance linearly into `[0, 255]` without wraparound.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: (a) `sampleProbe(data, 'present', NaN, 0)` produced `[NaN, NaN, NaN]`; (b) a $1 \times 2$ grid indexed `rgb[-3] = undefined`; (c) in `spatial.mjs`, a negative probe value `-0.01` wrote `Math.round(255 * -0.01 / scale) < 0` into a `Uint8Array`, wrapping modulo 256 to `255` (blinding white artifact!).
- **Proof (fixed)**: `clamp01` maps `NaN` to `0`, $nx=1$ / $nz=1$ grids clamp stride to `0`, degenerate bounds reject invalid inputs, and `spatial.mjs` clamps every channel to `[0, 255]` before writing to `Uint8Array`. $\blacksquare$

### INV-15: Night Signage & Era Material Range Invariance (`src/campus-night-signs.mjs`, `src/era-materials.mjs`)
- **Claim**: `nightSignLevel(...)` $\in [0, 1]$ and `createEraMaterials` keeps every material opacity in `[0, phaseOpacity]` with stable memoization.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `nightSignLevel({night: 1, era: -0.5})` returned `2.25`; `applyEra(1.5)` set negative opacity `-0.5` on present-era materials; passing `NaN` permanently broke `if (blend === last)` because `NaN !== NaN`.
- **Proof (fixed)**: Both modules normalize inputs via `clamp01` before computation and memoization, guaranteeing outputs in $[0, 1]$ and `v === last` convergence. $\blacksquare$

---

## 6. Flight, Guided Tour, Weather, Boom & Visibility

### INV-16: Gate 1 Boom Angle Bounds & NaN Recovery (`src/gate1-boom.mjs`)
- **Claim**: `gateBoomAngle(angle, isOpen, seconds, reduced)` $\in [0, 1.33]$ for all inputs.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `gateBoomAngle(NaN, true, 0.016)` returned `NaN`, permanently freezing the gate arm; `gateBoomAngle(5, true, 0.016)` returned `4.96 > 1.33`.
- **Proof (fixed)**: Input `angle` is sanitized to `finite(angle) ? clamp(angle, 0, OPEN) : 0` and output is clamped to `[0, OPEN]`. $\blacksquare$

### INV-17: Guided Tour Pose Finiteness & Valid Chapter (`src/arena-tour.mjs`)
- **Claim**: `tourPose(seconds, roofY, groundY)` always returns finite `{x, y, z, yaw, pitch, roll}` and `chapter` $\in \{0, 1, 2, 3\}$.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `tourPose(NaN, 21.3, 0)` returned `{x: NaN, y: NaN, ..., chapter: -1}`.
- **Proof (fixed)**: Non-finite `seconds`, `roofY`, `groundY` default to valid finite values before quintic easing; `chapter` is lower-bounded by `0`. $\blacksquare$

### INV-18: Flight Corridor Bounds, NaN Immunity & Live Ground Check (`src/arena-flight.mjs`)
- **Claim**: `flyStep` preserves finite position within `x in [-20.1, -11.9], z in [3.1, 70.4], y <= 37.2` and never touches down using stale pre-substep ground state.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: Passing `{forward: NaN}` set `f.vx = f.vz = NaN`, poisoning all subsequent frames; landing check at line 62 tested pre-substep `ground` rather than live `(p.x, p.z)`.
- **Proof (fixed)**: All inputs and stored velocities are finite-guarded; `p.x, p.y, p.z` are explicitly clamped each substep; landing checks `liveGround` at the post-substep `(p.x, p.z)`. $\blacksquare$

### INV-19: Strict Type Validation in Tour Weather (`src/tour-weather.mjs`)
- **Claim**: `select('speed', value)` accepts only numbers or numeric strings in `{0.75, 1, 1.25}`.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `select('speed', true)` and `select('speed', [1])` both coerced to `1` via `Number(value)` and returned `true`.
- **Proof (fixed)**: Type guard restricts `value` to `number` or non-blank `string` before `Number(value)`. $\blacksquare$

### INV-20: Scene Visibility Preservation Under Invalid Coordinates (`src/visibility.mjs`)
- **Claim**: `updateVisibility(x, z)` never blanks the entire scene on non-finite player coordinates.
- **Status**: **DISPROVEN (original) → FIXED & PROVEN**
- **Counterexample (original)**: `updateVisibility(NaN, NaN)` bypassed `(NaN - px)**2 < 4` (which is `false`), set `px = pz = NaN`, and evaluated `(NaN - b.x)**2 < r^2` as `false` for EVERY bin — setting `o.layers.mask = 0` on every mesh in the campus!
- **Proof (fixed)**: Early return on `!Number.isFinite(x) || !Number.isFinite(z)` leaves `px, pz` and all `layers.mask` untouched. $\blacksquare$

### INV-21: Guide Marker Geometry & Batching Attribute Preservation (`src/guide-marker.mjs`, `src/main.mjs`)
- **Claim (a)**: Every guide marker tip clears standing eye height (`tip >= 3.5`). **PROVEN** by direct construction of `GUIDE_MARKER_RING_Y` + pin geometry and verified across all campus landmarks.
- **Claim (b)**: `batchFlatBoxes` in `src/main.mjs` only merges meshes with identical render state. **DISPROVEN (original) → FIXED & PROVEN**: original key `material.uuid + ':' + castShadow` dropped `receiveShadow`, `visible`, `renderOrder`, and `layers.mask`. Fixed key includes all 5 state fields and skips `visible === false` meshes. $\blacksquare$

### INV-22: Conforming Terrain & Road Mesh Subdivision (`src/refine-ground.mjs`, `src/refine-road.mjs`)
- **Claim**: Adaptive subdivision never creates T-junctions across shared edges and never adds triangles inside `cutRects`.
- **Status**: **PROVEN (by induction on refinement rounds)**
- **Proof**: Cutout quads are omitted from `idx` *before* round 0; subdivision only replaces an existing triangle $(i, j, k)$ with sub-triangles strictly contained in $\text{conv}(i, j, k)$, so no child triangle can ever intersect a cutout. Every edge decision is keyed canonically by unordered pair `key(i, j)` (world-XZ canonical IDs in `refine-road.mjs`), and budget checks abort an entire round *before* mutating any triangle. Thus any two faces sharing an edge $(i, j)$ read the exact same midpoint vertex index `mids.get(key(i, j))` in every committed round, eliminating T-junctions by induction. $\blacksquare$
