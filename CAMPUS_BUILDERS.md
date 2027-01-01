# Campus Builders

Choose **Menu → Help Map Campus**, the footer on a place card, or a shuttle timing link. In walking mode press **F**. Switch to **General / New Spot** to report somewhere else. The old screenshot markup tool is still available through the menu and F.

## Running without a paid backend

Run `npm run serve` from the project root and open the printed local URL. The bundled app uses the existing `/api/corrections` inbox. Each accepted tip creates a private JSON file in `~/.tarumt/corrections` or the directory selected with `--inbox`. Keep that directory outside the public web root and use durable storage on a host. The owner inbox can review the same files as screenshot reports.

A local HTML file or a site with no working inbox stores unsent tips in IndexedDB on that browser and origin. Open **Menu → Campus Builders** to export JSON, retry when connected to a configured service, or delete a saved tip. No background transmission takes place. A failed or timed-out request may still have reached the server. Deduplicate by tip ID on review.

## Using a form service instead

Set one public URL before opening the app. Never put a secret in this value.

- Set `globalThis.CONTRIBUTION_ENDPOINT` in the host page before the app script, or insert `<meta name="contribution-endpoint" content="https://example.org/tips">` inside its head.
- For a source build set `VITE_CONTRIBUTION_ENDPOINT` and run the normal build and packaging process. The service exports this setting as `CONTRIBUTION_ENDPOINT`.

The configurable endpoint receives a POST of URL-encoded form fields. Use a Formspree form URL, a Worker that reads `request.formData()`, or an Apps Script web app reading `e.parameter`. Allow the site's origin to read the response. Confirm with HTTP 204 or a successful JSON response such as `{"ok":true}` or `{"success":true}` only after durable storage. A sign-in page or opaque response will leave a local copy.

| Field | Meaning |
| --- | --- |
| id, time | Stable retry ID and Unix milliseconds |
| locationId, locationName | Fixed target ID and display name, including direction and date for shuttle updates |
| category | bus, indoor, photo or shops |
| note, handle | Up to 480 and 48 characters respectively. Empty handle means anonymous |
| x, z | Optional map coordinates |
| photo | Empty or a JPEG data URL below 800,000 decoded bytes |

Allow for base64 and form encoding in request limits. Store photo files privately, with only the file reference in a spreadsheet. Enforce validation, rate limits, and spreadsheet text escaping on your own endpoint. Browser throttling is a courtesy only. Check provider limits before enabling photo submissions.

## Publishing verified changes

Add approved names to the corresponding record in [landmarks.mjs](src/contribute/landmarks.mjs) using the exact map label. An example record is `'Library': {contributors: ['@example']}`. The same record feeds the card and the Campus Builders list. Never publish private notes or unverified credit handles.

Block Q is an example survey target in the 3D overview. Set `status: 'unmapped'` to replace a generic building with its blueprint. For a zone without a wing, supply `footprint: {w: 20, d: 10, h: 8, yaw: 0}` in map metres and radians. Remove the status when verified. Walking geometry, coordinates and camera limits are unchanged. Rebuild and repack to publish changes.
