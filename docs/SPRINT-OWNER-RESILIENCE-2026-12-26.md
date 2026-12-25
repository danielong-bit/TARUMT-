# Owner Studio resilience review (26 December 2026, MYT)

Baseline: integrated review `99b5cf040bbfaa68a9c5b874ec8b3f5a35eb7cfa`. All observations below are from the real owner-panel source and CSS in a synthetic Chromium DOM fixture, with explicitly delayed or failing local mock API responses. No real login, visitor report, network submission, GPU or campus geometry was used in this fixture.

## Inbox lifecycle and privacy

Twelve targeted cases reproduced failing behavior before this change and passed after. Before/after evidence: [owner inbox resilience fixture](qa/SPRINT-OWNER-INBOX-RESILIENCE-2026-12-26.json).

- Typing a query during a refresh no longer cancels the request; newly fetched rows are filtered using the latest query. A transient, currently authorized refresh error remains visible while filtering cached rows, including actionable Retry.
- Definitive owner-access denial (401/403 or authentication redirect) clears report summaries, images, detail, selection and cached search/filter state; private detail DOM is removed on close. On reopening the modal, a new owner-authorized read must succeed before any retained private summaries or detail are displayed. Search/filter and selected report still persist within the same owner session. No private reports were added to browser storage, and Worker authentication remains unchanged.
- Status changes serialize across reports and refreshes. The UI locks status selectors while a write is pending. Back navigation remains available; a failed pending write is reported and offers a retry rather than silently disappearing. A stale read that began before a successful status write cannot undo the write's displayed value. Fixture confirms that scenario performs exactly one PATCH.
- Request cancellation and a 16-second timeout are both retained without relying on AbortSignal.any; an old request settling late cannot re-enable controls owned by a newer one.
- Keyboard Back restores focus to the opened report, or the search control if that report is hidden by a filter. The 320 px dialog has a reachable 44 px close target, 44 px controls, an intentionally scrollable sidebar and no dialog width overflow.

Reproduce:

```sh
PLAYWRIGHT_PATH=/path/to/playwright CHROMIUM_PATH=/path/to/chromium node scripts/owner-inbox-resilience-check.cjs
```

For the original source checkout only, copy the same script and run with `OWNER_RESILIENCE_BASELINE=1` to record the pre-fix failures. The full production owner/visitor browser fixture and integrated suite are separate acceptance gates, to be run against the exact packaged candidate by the integration owner.

## Explicit local draft safety

The old editor retained an unsaved draft through tool switches but did not arm a native leave warning. Deliberate reload could therefore discard edits made since the last explicit save silently. The new state tracks the **effective** draft (ignoring reordered sparse keys and redundant no-op offsets), with a baseline from the initial map, explicit local save/load or imported file. Unsaved local edits are labelled in the owner editor and map badge. A browser-native `beforeunload` guard exists only while that effective state differs from the baseline; successful Save locally, Load, import, or Undo to baseline removes it. Import is recoverable from its file and is labelled as imported, not silently persisted. Any new edits to an import re-arm the guard. A failed local-storage save does not mark the draft saved. No server write or autosave occurs, and switching tools in the same Studio does not trigger the warning.

[Real browser evidence](qa/SPRINT-OWNER-DRAFT-RESILIENCE-2026-12-26.json): the actual editor/prepareDraft module in a synthetic plan and camera rendered without GPU. Baseline dirty-warning assertion failed; eight post-change scenarios passed, including genuine Chromium beforeunload dialogs for a deliberate reload and a script-opened fixture window close (both dismissed, edited height retained), real reload after save with restored height, same-navigation panel switch, Undo, import, and simulated storage failure. Browser warning availability still depends on the platform/browser and prior user interaction. This is a safety aid, not a guarantee against mobile process termination or data loss.

Reproduce:

```sh
PLAYWRIGHT_PATH=/path/to/playwright CHROMIUM_PATH=/path/to/chromium node scripts/owner-draft-resilience-check.cjs
```

The focused Node regressions (Owner Worker, campus tools, overview approaches, and site) passed 19/19, including a new effective-draft fingerprint test. As with inbox, the integrated production build/browser acceptance remains separate.
