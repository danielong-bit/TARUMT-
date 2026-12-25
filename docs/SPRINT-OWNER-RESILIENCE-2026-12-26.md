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
