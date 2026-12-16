# TAR UMT · The Campus After (V7 Review)

An independently rebuilt first-person browser walk through TAR UMT Kuala Lumpur Main Campus in Setapak. Present is a daytime campus; Aftermath is fictional. These are not official campus maps or surveyed plans.

## Play offline

Download the review HTML and open it in Chromium, Chrome or Edge with WebGL 2 enabled. Choose **Start at Jalan Malinja** for the linked west-campus walk, or **Enter Gate 1** for the older campus route. On desktop, walk with WASD, look with the mouse, open the map with G and change timelines with T. On touch, walk with the left joystick, drag to look and use **Map** and **Shift**. Controls remain visible at the bottom. Keyboard P pauses; Escape also leaves pointer lock. The **Crouch** and **Sound** controls are optional.

**First walk:** Gate 1 → Bayu Walk under the Arena. Nearby Aftermath shows rain dusk with a few surviving warm lights. Other districts are not globally recolored. Photo-supported ground areas include the Library, Yum Yum, DTAR, the Block H courtyard, and the Rimba. The Map also lets you teleport to validated game locations or return to your last spot. Arena L6 and selected CITC spaces are walkable. Other upper floors may be scenery; Block B is a historical exterior only. See [the terrain and location audit](V7-走查与地形.md).

**West-campus walk:** Jalan Malinja → Gate 2 / CITC → Tun Tan Siew Sin → Block A → Block B → The Rimba. From under the Block A wave roof, turn onto the side paving before reaching the road. At the shaded bend turn toward the glazed west entrance, then follow the covered walk toward Rimba and cross its two low steps. From there you can continue behind the pavilion to Block C or take the west shelter towards the DK teaching lanes. See [Rimba district walkthrough](RIMBA-DISTRICT.md). All of those legs also walk in reverse. In the game this is a continuous outdoor route; the Block A and Block B office doors stay closed. In **G**, choose **Block B** to start at the west entrance or **Return to last spot** to resume where you were.

**Yum Yum to Rimba:** Press **G → Yum Yum · Rimba route** to face the west stairs. The main **Yum Yum** stop is by the café and mini-mart on the same floor. Cross to C before turning and enter Rimba through the side shelter; see [Yum Yum → Rimba](YUM-YUM-TO-RIMBA.md).

## Reproduce the release

Requires Node 22.12 or newer for the build, not to play the packed HTML.

```sh
npm ci
npm test
npm run build
npm run pack
```

Open `release/TAR-UMT-The-Campus-After.html`. The packer embeds all JavaScript, CSS, the gate model and material maps; no backend or asset requests are required. `TAR_QA=1 npm run build` provides instruments for test fixtures, but never distribute a QA build as the playable HTML.

## Layout

- `src/` contains the runtime, movable viewpoint, materials, gameplay collision and the route-specific campus packs.
- `lighting/` contains C++17 BVH integration, scene extraction, packed chart/probe data and verification. `node lighting/verify-surface-scene.mjs` checks the extracted mesh and packed bytes. Pass `--assets-only` to check the packed cache without comparing geometry. An inherited lighting checkpoint will not match newer terrain; that is not a geometry verification pass.
- `test/` contains fixture tests for walkable zones, blocked geometry, navigation, weather, lighting and both rendering detail tiers.
- [Chinese quick start](START-HERE-V7-中文.md) and [review scope and limitations](REVIEW-SCOPE.md). The adjacent reference notes credit the real campus photographs, map and virtual tours.

The engine uses [Three.js r185](https://github.com/mrdoob/three.js/tree/r185), WebGL 2, local baked diffuse illumination, realtime shadows and a bounded desktop puddle reflection. The touch tier simplifies effects, not the movement controller. There is no physical-device frame-rate claim. A native 4K still, if included in the proof, is not a frame-rate test.
