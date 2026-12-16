# Irradiance pipeline

**V5:** see [Gate 1 + Bayu Walk surface lightmaps and directional volumes](SURFACE-V5.md) for the local triangle bake, API, checks and limitations. The earlier campus-wide fallback below remains in use outside the local sites.

## Campus-wide fallback
`node scene.mjs` captures static mesh boxes from the procedural campus builder and tree placement, plus segment proxies for the Arena. `node bake.mjs` compiles the BVH/C++17 tracer in a temporary directory, traces both seeded climates and writes `irradiance.json`. No disk cache or network is needed beyond Node dependencies already installed. Use `CXX=clang++` to override the default compiler. A sample manual build:
```sh
node lighting/scene.mjs
node lighting/bake.mjs
node lighting/verify.mjs
cp lighting/irradiance.json src/irradiance.json
npm run build && npm run pack
```
49 × 25 spatial probes at eye level, each restricting the initial integration to the upward hemisphere. 768 primary rays at each probe, 5 maximum diffuse reflections, diffuse interreflection with sky and shadow-tested directional sun at later bounces. Camera-primary direct sunlight is excluded from the cache: the live sun and shadow renderer supply it. Samples accidentally inside simple occluders are relocated to nearby free space. Both eras share the grid and are mixed smoothly in the renderer. Desktop uses spatial interpolation from the grid throughout the scene; Lite uses one interpolated fill light at the player. This is diffuse grid irradiance from approximated occluders, not surface-texel lightmaps or a 3D directional probe volume.
