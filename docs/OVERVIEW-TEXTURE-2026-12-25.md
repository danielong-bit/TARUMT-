# 25 December — exact overview texture transfer
Baseline GitHub main a8422221293007db026f5db5c6a74b28a4fd453f. Browser software GL only. The actual worker returns an exact top-down Canvas2D RGBA8 array. Previously the main thread recreated a 3975×2640 Canvas2D, wrote its pixels and uploaded it as CanvasTexture. Startup traces included this upload (up to 2.5255s sync), and an 11.639s asynchronous raster DoWritePixels overlap in a separate measured run (not proven to be exclusively this call). The candidate avoids the extra main Canvas2D write by copying vertical rows into an explicit bottom-up DataTexture, with identical SRGB RGBA8, linear/trilinear mipmapping, anisotropy, clamp and alpha properties. The prepared source buffer is not mutated. The original fallback Canvas path remains for unknown/insufficient texture limits or allocation failure; worker and synchronous non-worker fallback are untouched.

## Exact actual worker+WebGL verification
Full resolution 3975×2640, 41,976,000 source RGBA bytes. Two independent isolated WebGL runs, opposite upload orders:
- Full candidate vs Canvas baseline: **55,961,368 bytes across all 12 mip levels**, zero changed bytes, maximum channel delta 0 in both runs.
- Three rendered camera/light conditions (campus day, oblique night, near entry) each 960×540, all 2,073,600 RGBA bytes per view match exactly. The explicit flipped rows implementation is selected over depending on platform-specific typed-array flipY behavior; both variants measured exact here.
- Lite 2915×1936, all 12 mip levels 30,094,052 bytes exact, same three camera views zero differences.
- All runs completed with zero GL errors.

| Isolated run | Canvas setup + submit + fence | Explicit flipped rows | Difference |
|---|---:|---:|---:|
| Full, Canvas first | 1,805.9ms | 1,366.1ms | −24.4% |
| Full, explicit first | 1,932.9ms | 828.3ms | −57.1% |
| Lite | 723.5ms | 687.0ms | −5.0% |

The timed isolated tests include real nonblocking completion fences; the pixel comparisons occur afterward. These are not hardware FPS or a general full-game load-time claim. The sampled full upload submission dropped 619→123.7ms in forward and 841.8→79.5ms in reverse, with no shader/appearance change. Existing CPU texture buffer retained for context restoration.

The CPU-only landscape worker alone took 4.620s uninstrumented and 4.889s traced; three reads 3.556s total in the latter (2.903s first flush of actual painted footprint mask, 143ms fine surface pass, 510ms final transfer) plus putImageData 17.2ms. The first read is required for tree exclusion and the final read contains alpha compositing after noise, so eliminating either without exact evidence is unsafe. No worker source or map art modification made.

Pending: normal production and real context restore review after integration; do not infer an overall cold-start speedup.

Combined H diagnostic completed with no errors, and **no ≥8ms 3975×2640 Canvas2D main-thread write** was recorded after direct typed-data upload. G overview worker await 13.713→10.551s, model stage 14.177→15.905s; no isolated total stage speedup assertion. Production H full tests **835/835**, perf checks **22/22**, Vite build and offline pack succeeded. Actual normal and fault-injected context restore checks passed; the three inherited deliberate-fault driver warnings remain disclosed in the companion report.
