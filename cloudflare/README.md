# Cloudflare multiplayer

The static offline build remains solo. The Pages package enables the existing
Multiplayer menu and serves the same client with a same-origin socket.
Use /#public to open matchmaking. For a guaranteed shared room, create a
private room and copy the invite. Each room has six places.

The private Worker exports CampusRooms. Pages binds it through ROOMS. Each
site hostname gets its own matchmaking pool, so preview clients never enter
production. Only /api/friends and /api/friends/online run the Pages router.
No Render endpoint, API credentials or account IDs are bundled. Chat, positions,
voice and reconnect tickets live in memory. A Worker restart can end active
sessions. Private reports remain local in this build.

From the repository root, after building play/index.html, use Wrangler 4.60.0
with Pages and Workers Scripts access. Deploy a preview before promoting.

    node cloudflare/package.mjs
    npx wrangler@4.60.0 deploy --config cloudflare/wrangler.jsonc
    cd cloudflare/pages
    npx wrangler@4.60.0 pages deploy --branch multiplayer-preview
    cd ../..
    node cloudflare/smoke.mjs https://PREVIEW-HOST
    cd cloudflare/pages
    npx wrangler@4.60.0 pages deploy --branch main

For local tests start the Worker and Pages in separate terminals.

    npx wrangler@4.60.0 dev --config cloudflare/wrangler.jsonc --local --port 8792

    cd cloudflare/pages
    npx wrangler@4.60.0 pages dev --port 8794 --do ROOMS=CampusRooms@tarumt-campus-rooms

Then run from the root.

    node cloudflare/smoke.mjs
    node --test test/friend-rooms.test.mjs test/friends-voice.test.mjs
