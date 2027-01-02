# Optional campus voices and characters

The default game works without downloaded character models or recorded speech. It uses local procedural characters, captions and synthesized effects. Only add media cleared for distribution.

## Replacing a character

1. Export a self-contained, skinned GLB with the standard Mixamo or No Fingers hierarchy. Match the character bind pose to the animation rig. The adapter keeps movement in world space, so export in-place motions.
2. Put it in `public/models/characters/`. Filenames, roles and heights in metres are listed in [manifest.json](../public/models/characters/manifest.json). For example, adding `guard.glb` replaces security staff. The two player entries cover external views of the avatar, including photo and mirror subjects. First-person hands use their own rig.
3. Add shared clips such as `animations/Idle.glb` and `animations/Walk.glb` under that directory. One animation per file works directly. For bundled actions, add an `aliases` object to the role entry, for example `{"Idle":"Standing Idle"}`. Motion priority is shared file, embedded clip, then procedural pose. No finger tracks are required.
4. Restart Vite or rebuild, then test the guard, a walking student, an NPC with a phone, and the handoff to idle. Models share mesh resources but have separate bones and mixers.

## Recording dialogue

Use [voiceBank.mjs](../src/sandbox/voiceBank.mjs) as the script. Save each short line under `public/audio/voices/` by its exact cue key, for example `warn.mp3`, `warn-kids.ogg`, `chase2.mp3` or `tissueThanks.ogg`. Keep one browser-compatible file per cue. If both extensions are supplied the index prefers MP3. Where the Kids transcript differs, the game will use subtitles alone until the Kids clip is present.

Open a walk, interact once to unlock audio, and compare the warning with sound on, muted, and with Kids Mode enabled. Up to three speakers may overlap.

## Serving

Run `npm run dev` again after adding files. For production run `npm run build` and deploy the complete `dist/` directory. The Node packed-game host also serves indexed files from `public/` after rebuilding and repacking the game and restarting the server. Keep the optional media with that server deployment. A standalone HTML export opened via `file:` always uses built-in fallback characters and captions.
