# First walking-frame context-loss race (isolated candidate)

The sixth certified public package (SHA-256 `f6868199c97139ba4700b1ef093a0725d3e05d78ec76eabb575418580449ceff`) was separately fault-injected in actual Chromium SwiftShader, Lite 640×400. At page 55,162.1 ms real WebGL context-loss injection occurred inside the first walking-frame fence. The application showed terminal “First walking frame did not complete. Reopen to retry.” at 58,839.9 ms, **before** the actual loss event at 58,849.5 ms. Restoration at 59,932.9 ms could not clear that prematurely terminal state. Root retained the exact baseline diagnostic separately.

The fence drain already detects raw `isContextLost()`; the first-walking-frame transaction previously checked only the event-backed graphics state when deciding to retry, reveal or fail. This candidate uses a single current-generation cancellation guard for all those paths, requiring the raw context to remain live and the same renderer, epoch and view ownership to remain current. It avoids rendering again in the raw-loss-before-event interval. Only the existing actual browser loss/restoration handlers own pause, recovery and the restored generation. The original terminal-error latch, fence timeout, bounded retry and post-restoration real fence are unchanged; live, unconfirmed fences still fail explicitly.

Deterministic regression reproduces a raw loss inside `fenceSync` before its real event, verifies cancellation without retry/terminal/reveal, later actual event-driven pause/restoration and rejection of the old epoch, then successful genuine fresh fence. A separate live-context failure verifies two attempts and terminal eligibility. Existing terminal-late-restoration and actual Three shadow-ownership tests remain unchanged. **28/28 focused tests passed.**

The entry fault harness now accounts for the existing intentional pause/input release on loss. It requires a completed restored-generation fence and loader/curtain reveal before explicitly clicking existing Continue, then verifies walking, map return and resume. It does not bypass the normal first-frame guard. Existing startup and late-restoration checks are retained. Reproduce in the same actual packed public entry point:

```sh
NODE_PATH=/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules \
CHROMIUM_PATH=/tmp/chromium FAULT_MODE=entry FAULT_QUERY=lite=1 \
FAULT_WIDTH=640 FAULT_HEIGHT=400 FAULT_TIMEOUT=300000 \
FAULT_OUT=/tmp/tarumt-context-entry-after.json \
node scripts/perf-context-recovery.cjs PUBLIC-PACK.html
```

This is a production fault diagnostic, not a hardware latency benchmark. Actual packed post-fix entry recovery and full integrated acceptance remain pending root.

Actual candidate trace (public SHA-256 `b77ef67369b7b0b620ae2af871fe31970ef88bfd0d7658d3c3f8988936da7bb3`) reached the restored paused cover without terminal error. The capture-phase observer saw the loader still closed before the application's actual loss handler opened it. The diagnostic initially mislabeled this as early post-restoration reveal; only the first close after an observed loss-open state, no earlier than real restoration, is now accepted. The corrected checker replays this trace and identifies the walking preparation draw serial 2482, genuinely completed at 111148.1 ms, before the paused cover at 111149.6 ms and actual loader close at 111735.2 ms. Two focused trace regressions reject any close during loss, stale generations and earlier shader-only fences. The application package is unchanged; full repaired entry journey is pending rerun.

Root actual packed public candidate verification (03:52 MYT): [entry context-loss trace](qa/SPRINT-CONTEXT-ENTRY-AFTER-2026-12-26.json) PASS. Exact candidate SHA b77ef67369b7b0b620ae2af871fe31970ef88bfd0d7658d3c3f8988936da7bb3, real WebGL loss and restore + restored epoch 1 walking preparation fence drawSerial 2482 completed before paused cover/loader reveal. Explicit Continue, actual walking, map return, resume all passed, zero page exceptions. The initial harness run had an observational pre-handler loader snapshot mistake; repaired harness confirmed real trace, no app guard loosened. Startup and late-restore candidate tests as well as full integrated suite and actual owner/public production flows remain separate acceptance gates. This is a source review checkpoint only, no main change/deploy.
