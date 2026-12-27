# Student model and public campus startup

The shared site serves the same Yuri rig for students and other players. The full game remains a single HTML download for offline play. The optional Mio and Mayu variants are absent from this startup path. Both eras remain available.

## Transfer cost

| Resource, bytes | Original at `abb7c98` | Current |
| --- | ---: | ---: |
| Yuri GLB on disk | 7,275,156 | 4,345,016 |
| Hosted GLB, gzip | 6,374,129 | 3,465,358 |
| Hosted HTML, gzip | 3,858,062 | 3,858,222 |
| HTML and GLB together | 10,232,191 | 7,323,580 |
| Offline HTML including model | 20,289,884 | 16,383,028 |

These are HTTP body sizes from the Node host. Sound and additional map previews are requested separately. The model saves 45.6% on the wire and the combined transfer saves 28.4%. An unchanged model retains its immutable, content-specific URL.

An early response header previously made the browser download the student while receiving the packed game script. On a narrow connection those two large transfers competed. The hosted page now places the preload after the module, letting the browser receive the game earlier and fetch Yuri during scene construction. The actor readiness check and first rendered frame still precede entry.

## Playtest

Three fresh Chromium 156 processes per condition used a 390 × 844 touch viewport, reduced motion, disabled cache and a local server. The network profile used 5 Mbps downstream and 80 ms latency. Each trial opened `/#public`, waited for the loading screen to close, tapped the public join button and waited for both the room control and a clear view with no entry curtain. All times below start at navigation. Trials ran serially in the order A B C, B C A, C A B.

| Condition | HTML received, median | Model received, median | Loading ends, median | Gate 1, median | All Gate 1 times |
| --- | ---: | ---: | ---: | ---: | --- |
| A · original | 12.33 s | 16.59 s | 57.03 s | 60.99 s | 49.15, 64.03, 60.99 s |
| B · new GLB alone | 11.90 s | 11.41 s | 45.99 s | 49.82 s | 59.77, 47.42, 49.82 s |
| C · new GLB and later preload | 6.36 s | 12.50 s | 39.67 s | 44.02 s | 43.18, 44.02, 77.51 s |

The most consistent effect was receiving the page earlier, from 12.32–12.54 s to 6.32–6.47 s. Gate 1 was 16.97 s earlier at the median, with substantial variation in SwiftShader rendering time. The slowest run was in C. A sample this small cannot predict the time saved on a phone. Free server wake-up, public internet and real mobile GPUs are outside the test.

The three groups use the same packed game from `abb7c98`, substituting just the GLB and server behavior for each trial. Rebuilding from source changed minified names, adding 68 gzip bytes to the final page relative to C. The transfer table uses the rebuilt release.

## Visual checks

- The optimizer verifies the source checksum and compares every decoded RGBA byte of the 14 retained texture maps with the lossless WebP version at the original dimensions. It shares duplicate maps across the two sides of hair and clothing.
- The intensity inputs in `KHR_materials_specular` use only the alpha channel. Four unique source images across five materials have constant alpha 255. A factor of 1 preserves that intensity. Base colors and normal maps are still sampled.
- The mesh has 30,718 triangles. A test checks the original mesh, scene nodes, skin and animation data, including the payloads of all 814 accessors and the Walk clip's 774 channels.
- The WebGL check uses the game's loader and mixer. Four camera positions at four times in the walk cycle plus four close-ups give 20 comparisons at 440 × 600. The model is lit in a controlled scene.
- The original garment has 1,224 vertex positions shared by two layers. Independent texture decodes could reverse their draw order on repeat loads of the same original file. In a front close-up this changed 8,343 pixels. The reference uses the original mesh order, dress then dressBack, as in multiplayer clones. The new model shares those texture loads and runs with its normal draw order.
- With this reference, all 5,280,000 pixels matched in Chromium 156 with SwiftShader. This checks the selected poses and lighting. Other renderers and lighting conditions may differ.

## Reproduce

Use a separate checkout for the old server. The normal game needs no extra dependencies. For these optional checks, make Playwright and Chromium available to Node. Regenerating the asset also needs sharp 0.35.5. The packer only accepts the exact source from `abb7c98` and refuses to replace existing files.

```sh
npm ci
git worktree add --detach ../campus-before abb7c98
npm ci --prefix ../campus-before
export CHROMIUM_PATH=/usr/bin/chromium
original=../campus-before/src/assets/student-yuri.glb
current=src/assets/student-yuri.glb
node scripts/optimize-student.cjs "$original" ../student-rebuilt.glb
node scripts/qa/student-render.cjs "$original" "$current" ../student-views
node --test test/student-asset.test.mjs test/campus-server.test.mjs
node scripts/qa/friends-benchmark.mjs

# Original, compressed only, compressed with the later preload
CAMPUS_ROOT=../campus-before node scripts/qa/student-startup.cjs "$original"
CAMPUS_ROOT=../campus-before node scripts/qa/student-startup.cjs "$current"
CAMPUS_ROOT=../campus-before CAMPUS_SERVER=scripts/serve-campus.mjs node scripts/qa/student-startup.cjs "$current"

# Additional smoke test on the fully rebuilt release
node scripts/qa/student-startup.cjs "$current"
```
