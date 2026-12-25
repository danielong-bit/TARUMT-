# Campus report inbox

Open /admin with the site owner's ChatGPT account. The STUDIO button reopens the dashboard. Visitor reports are stored in the private Sites R2 binding BUCKET. Refresh to fetch new reports. Mark a report In progress or Resolved to update its shared status. View on campus centers the map at the submitted coordinates.

Use F during a walk or choose Report map issue from More. Submit report sends the screenshot, marks, view coordinates, note and optional reference photo to the site. Save locally keeps the report on this device only. Local reports and owner editing drafts do not sync across devices.

## Hosting

Use the same Git revision for both packed HTML builds. Run npm run build and node scripts/pack.mjs, keeping a copy of the packed HTML, then repeat with TAR_OWNER=1 for the Vite build. Place the public HTML at dist/client/index.html in the Sites checkout. Run node scripts/admin-worker.mjs with the public HTML path, owner HTML path, dist/server/index.js output path and SHA-256 of the trimmed lowercase owner email. Keep owner HTML out of the public asset directory. Declare "r2": "BUCKET" in the Sites hosting manifest. The Worker relies on the Sites gateway for authenticated identity headers.

Run node --test test/owner-inbox.test.mjs to check the generated Worker with a simulated bucket. The offline HTML alone cannot deliver submissions.
