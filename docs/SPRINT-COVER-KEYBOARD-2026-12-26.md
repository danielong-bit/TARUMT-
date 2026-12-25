# Keyboard access to the walking pause cover

Actual packed production Chromium, SwiftShader Lite at 800×600 desktop (reduced motion), offline. Normal map startup, Gate 1 entry, walking Menu button, no QA hooks. The seventh certified public file was the baseline.

| Real keyboard interaction | Before | After |
|---|---|---|
| Enter on Scene options | Focus stayed on trigger | Focus on visible Afterglow checkbox |
| Tab next | Skipped to overview | Living campus switch |
| Left arrow on focused volume | 100% to 95% | 100% to 95%, unchanged native slider |
| Escape on volume | Options stayed open | Closes Options, restores its trigger |
| Enter on Places | Focus stayed on trigger | Inside Campus |
| Tab next | Skipped to film action | Gate 2 / CITC |
| Escape on Place | Closed, left focus on now-hidden Place | Closes Places, restores its trigger |
| Resume with keyboard Enter | Passed | Passed |

Because mobile styling depends on the current popovers-before-dock DOM order, keep markup and layout intact. On keyboard (and regular desktop) activation, focus the first displayed enabled control; preserve existing touch-pointer behavior. Handle Escape within the pause cover before global walking shortcuts ignore input controls, and restore the original trigger. No change to audio preferences, route content, navigation state, geometry, graphics guards, or player input simulation.

[Actual baseline](qa/SPRINT-COVER-KEYBOARD-BEFORE-2026-12-26.json): three of nine checks passed, six focus/dismissal checks failed as shown. [Actual isolated keyboard candidate](qa/SPRINT-COVER-KEYBOARD-AFTER-2026-12-26.json): nine of nine checks passed, no page errors, exact public SHA-256 `4d4520097ead9dde4a4d410c22f2b916bb3cb6004c9346882ec625d8b90ebd3a`. Twelve surrounding cover, audio, and startup ownership tests passed. Run the actual harness against a public package with `COVER_EXPECT=fixed` for assertions or omit it to record a baseline. Full integration still required.
