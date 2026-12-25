# Campus report inbox and Owner Studio

Open `/admin` with the site owner's ChatGPT account. The **Studio** button and **Inbox / Models / Alignment / Plan / Stats / Local reports / Explore** shortcut bar share the same authenticated campus session. You can open the inbox or reference plan over the model editor, then return without losing the active edit or undo history. Switching Models and Alignment keeps the current aerial draft. **Explore** restores the normal visitor map without signing out. Sign out is a separate action.

The inbox shows counts by status, searchable place/description summaries and the current filter. Open a report to review its screenshot and marks. Change status to **In progress** or **Resolved** in the detail view; stay on the report after saving. **View on campus** centers the map at the submitted coordinates. Refresh fetches new reports without clearing the search or selected report. An interrupted or unavailable inbox does not delete local reports. Unreadable metadata is counted rather than blanking the inbox.

Visitor reports are stored in the private Sites R2 binding `BUCKET`. Use F during a walk, a place's **Report map issue** action, or More → Report map issue. Submit report sends the screenshot, marks, view coordinates, note and optional reference photo to the site. Save locally keeps the report on this device only; More → My local reports reopens that browser archive. Local reports and owner editing drafts do not sync across devices. Model editor changes remain aerial-only and do not silently modify the walking world.

## Hosting

Use the same Git revision for both packed HTML builds. Run `npm run build` and `npm run pack`, keeping a copy of the packed HTML, then repeat with `TAR_OWNER=1` for the Vite build. Place the public HTML at `dist/client/index.html` in the Sites checkout. Run `node scripts/admin-worker.mjs` with the public HTML path, owner HTML path, `dist/server/index.js` output path, and SHA-256 of the trimmed lowercase owner email. Keep owner HTML out of the public asset directory. Declare `"r2": "BUCKET"` in the Sites hosting manifest. The Worker relies on the Sites gateway for authenticated identity headers; do not expose those header values to the public or substitute a client-side owner check.

Run `node --test test/owner-inbox.test.mjs test/campus-overview.test.mjs` to exercise private route gating, status transitions, input validation, origin checks, oversized streamed payloads, duplicate submissions, corrupted summary handling and local reports. The offline HTML alone cannot deliver submissions. /admin/ redirects to /admin. Owner replies are private/no-store; the public asset does not include the owner editor.

## Browser regression (local fixture, optional)

After packing both builds, use an installed Playwright and Chromium:
```sh
PLAYWRIGHT_MODULE=playwright CHROMIUM_PATH=/path/to/chromium \
 node scripts/owner-browser-check.mjs public.html owner.html /tmp/studio-proof
```
The browser check serves the actual generated Worker with a simulated authenticated account and in-memory report bucket on localhost. It never accesses a real account or live reports. It covers the `/admin` entry, inbox status/search, owner shortcuts, editor continuity, mobile layout and the actual map-to-walk transition. Live Sites gateway login/session behavior still requires a real owner-side smoke test after review and publication.

### Review checkpoint

The 23 focused Node tests (owner inbox, campus overview, camera fence, startup ownership and overview responsiveness) pass. The first production browser pass through the generated Worker with simulated private storage confirmed opening Studio, searching and changing status without exiting the detail, locating a report, moving between Inbox, Models, Alignment, Plan, Local reports and Stats, retaining the edited building value and Undo, returning to Explore in the same navigation, and mobile viewport bounds. It also exposed global game typography leaking into Studio, which is corrected in the follow-up scoped styles. The revised detail view now prioritizes the report image instead of repeating the list filters and summaries. No live authentication or production reports were accessed. The experimental owner-only cold walking startup reached the walking view but the software renderer's loading dialog reported a graphics error; that optimization was removed. Owner and public builds retain the original walking preload policy. No startup speedup or completed first-person graphics is claimed from that run.

After the visual fixes, a lightweight Chromium fixture using the real Owner Studio module plus the game's theme/portal styles passed desktop title/sidebar positioning, a valid report image with visible marks, focused detail layout, inline status PATCH, retained search, mobile title and all seven visible portrait shortcuts with no page errors. This is layout/interaction proof using synthetic records, not a live campus render or deployment. The full production browser check remains the release gate for the integrated walking/public capture flow.
