# Explore TAR UMT with friends

Open the [live TAR UMT campus](https://tarumt-campus.onrender.com/) on both devices. The first visit after an idle period can take longer while the free Singapore service wakes up. Rooms need the campus server. Downloaded HTML and static sites such as GitHub Pages support solo exploration.

## Join without a code

Open the [public campus entrance](https://tarumt-campus.onrender.com/#public) or tap **Friends** in the game. Choose **Join public campus**. Nicknames are optional and duplicates receive a number. From the map you start at Gate 1. If you are already walking, you stay where you are.

There is no sign-in or student verification. Anyone can join. The server puts you with other online players and starts a new group when six seats are occupied. Friends who need the same group should choose a private room. The public campus is for free exploration. Public arrivals never advance a private walk.

Tap the **Campus** button to see your group or open **Chat**. **Mute** next to a player hides their new messages, voice and waves for you. It does not hide your own messages from them. The setting lasts while you both remain in the group, including a successful reconnect. **Leave room** exits multiplayer.

When a new message arrives outside the visible conversation, a red dot appears on the chat bubble, the **Chat** tab and the overview's friends button. Open **Chat** to clear it. Reading the player list leaves it unread. You will not get a dot for your own messages.

Public groups disable direct calls to avoid exchanging network addresses with strangers. For public voice, choose **Use server audio**, then **Turn mic on** to speak. Any other player who joins server audio in the group can listen. Do not share personal information.

## Meet friends in a private room

1. Open **Friends**, choose a nickname and select **Create private room**. The game does not verify TAR UMT student membership or use university single sign-on.
2. Choose **Copy invite** and send it privately. A friend can also open **Friends** → **Join with a code**, enter a different nickname and the eight-character code, then choose **Join room**. Anyone with the code can join while there is space.
3. Each player should choose **Meet at Gate 1** in **2026**. Look for nearby name tags, wave and send a message.
4. Select **Walk from Gate 1** or **Auto walk** to reach **Library**, then head to **Yum Yum**. Bring at least two players. Wait at each stop until everyone in the room is within six in-game metres of the arrival point.

Rooms hold up to six players. Rejoin by code while a friend is still there. Chat history is not replayed. The server handles messages in transit. Only send information you would share with the whole room. Rooms disappear when empty, after two hours or on server restart.

### Switching between Wi-Fi and mobile data

Keep the game tab open. When a connection drops, the game tries to reconnect for up to 30 seconds. The server holds the player's nickname, colour and checkpoint during that window. Friends see **Reconnecting…** and the walk waits for the missing player. On return, the game shares the latest position and leaves voice off. Review any draft before pressing **Send**. Messages sent by others during the outage will not be replayed.

A private reconnect ticket exists only in the open page and server memory. Only the room code goes in an invite. Leaving the room normally releases the slot immediately. Refreshing or closing the page loses the ticket. After a lost connection, wait for the reservation to expire if your nickname is still in use. A server restart clears all reservations and rooms.

### Find a place

Try `Main Library`, `圖書館`, `Perpustakaan`, `Pintu 1`, `Block L` or `canteen`. Numbered searches pinpoint DK 1–8 and Bus Stops 1–5. DK 2 and DK 6 have modeled rooms. Directions lead to the shared DK walkway. Bus walks start at the Stop 2 kerb. Search `Wangsa Maju` for the published shuttle timetable, or `orientation` for Student Intranet guidance.

## Use voice by choice

Voice starts off. In a private room choose **Listen** to hear friends without sharing audio. If the browser blocks playback, tap **Play audio**. Choose **Turn mic on** and approve browser access to speak. **Mic on · Mute** stops capture while you keep listening. **Leave voice** keeps you in the game. **Leave room** also disconnects voice.

The teal mic means capture is on. A mint ring pulses around it when your mic picks up sound. Inside the room, the button reads **Speaking · Mute**. With reduced motion enabled, the ring stays still while speaking. This indicator measures your local input, including when you are alone. Check the connected count to see whether anyone else has joined voice. The meter sends no audio or activity data of its own.

Phone voice requires HTTPS. Direct calls use WebRTC. The campus server relays connection information and browsers exchange audio directly or through TURN. Peers and connectivity services can learn network addresses. Opt in only with trusted friends. Text chat works without a microphone.

If a direct call fails, open **Server audio** and have everyone who wants to talk choose **Use server audio**. Switching stops the old microphone. Tap **Turn mic on** again to speak, or leave it off to listen. Only room members in the same voice mode hear one another. Choose **Leave voice** to disconnect before trying a direct call again.

Server audio requires a browser with Web Audio and AudioWorklet. The existing encrypted game socket carries short speech packets to the game server. The server can access the audio and forwards it live to other server-audio listeners in that room. There is no recording or replay. Switching is always manual. After a reconnect, voice stays off until you choose it again.

## Run locally

Use Node.js 22.12 or newer and start in the repository root.

```sh
npm ci
npm run serve
```

Open `http://127.0.0.1:3000/` in two browser profiles. The server reads `play/index.html` at startup. For development use `npm run dev` and the Vite URL it prints. Keep Vite private.

To refresh the packaged game after editing the source, stop the server and build with `TAR_OWNER` and `TAR_QA` unset.

```sh
npm run build
npm run pack
cp release/TAR-UMT-The-Campus-After.html play/index.html
npm run serve
```

For a short test on trusted Wi-Fi, use `npm run friends`. On the phone, open the computer's LAN address, such as `http://192.168.1.20:3000/`. Restrict the port to your test network. This command disables report submissions. Plain LAN HTTP supports the game and chat. Use HTTPS for phone voice and clipboard access.

## Host on HTTPS

Run **one** persistent Node process. Rooms live in that process's memory. A static host cannot relay the room's WebSocket traffic.

### Managed Node host

The optional [Render blueprint](../render.yaml) starts the checked-in game on a single web service in Singapore. In the hosting dashboard, create a Blueprint from your repository, review the plan and deploy. Use the assigned HTTPS URL on both phones. The free service may take time to wake up. A restart clears all rooms. For cross-network voice, add the [TURN configuration](#voice-across-different-networks) through private environment settings.

### Self-host with Caddy

Point your domain at Caddy, allow ports 80 and 443 and replace `campus.example.org` below. Run Node as an unprivileged user.

```sh
CAMPUS_PUBLIC_ORIGIN=https://campus.example.org npm run serve -- --host 127.0.0.1 --port 3000 --no-inbox
```

This Caddyfile enables HTTPS and WebSocket upgrades for the game.

```caddyfile
campus.example.org {
    @campus path / /index.html /play/ /play/index.html /api/friends /campus-assets/* /healthz
    handle @campus {
        reverse_proxy 127.0.0.1:3000
    }
    handle {
        respond 404
    }
}
```

Keep the Node port private. Other proxies must forward upgrades at `/api/friends`, preserve the browser's `Origin` and pass the original `Host` and `X-Forwarded-Proto: https`. Set `CAMPUS_PUBLIC_ORIGIN` to the browser's exact origin, including any non-default port. Apply connection limits at the proxy. If access must be restricted to students, protect both the page and socket with your institution's access controls.

### Cache and restarts

Allow `/campus-assets/*` in any path allowlist. Keep the `Link`, `ETag`, `Cache-Control` and `Vary` response headers intact. The shared host identifies the student model with a `rel=related` header. The preload tag follows the packed game script so the model downloads while the game prepares the scene. A content-specific URL lets the browser reuse the model across unrelated updates. A matching HTML validator returns HTTP 304. A missing model or a different source file leaves the model embedded. The local corrections server and downloaded HTML always keep the embedded version.

The shared host also serves sound clips and map previews on demand, with a separate cache entry for each file. The small Gate 1 banner stays in the page. The first view still waits for the 2026 walking scene and the map frame. The game can prepare 2126 graphics during idle time and finishes that work when the player switches eras.

Set the host's HTTP health check to `GET /healthz`. It returns a small status response without room codes, identities or traffic information. During a managed restart the server asks connected browsers to close with WebSocket code 1012. All rooms are temporary. Players need a new invite after a restart.

### Map reports

Both hosted examples disable `POST /api/corrections`. Use **Save locally** in this setup. To accept reports, remove `--no-inbox`, permit only that POST endpoint for authorized users, enforce upload and rate limits, and store the private inbox outside the web root. Set `CAMPUS_INBOX` or `--inbox` to change the default `~/.tarumt/corrections`. Reports can contain screenshots, locations and attached photos. Never expose the inbox as a web directory.

## Voice across different networks

Browsers use Google STUN by default when opted-in WebRTC peers connect. Set `CAMPUS_ICE_SERVERS='[]'` to disable external ICE servers. Restrictive networks may require TURN for WebRTC. The separate **Server audio** option uses the existing WSS connection without a TURN service. Budget around 12 kB/s per active speaker per listener, plus transport overhead, for this mode. Silence and backlogged speech packets may be dropped. No speech is sent when there are no other server-audio listeners.

For a coturn deployment with TURN REST authentication, enable `use-auth-secret` and set `static-auth-secret` on the relay. Supply that same secret privately to the Node process as `CAMPUS_TURN_SECRET`. The following example assumes a reachable relay with a valid certificate.

```sh
export CAMPUS_ICE_SERVERS='[{"urls":"turns:relay.example.org:5349?transport=tcp"}]'
```

Restart the server after changing its environment. Players receive temporary relay credentials. Room members can read credentials supplied directly in `CAMPUS_ICE_SERVERS`. Keep secrets out of the JSON, client and repository. Set relay quotas.

## Check before inviting a group

- On two devices, create and join a room, then verify movement, waves and text in both directions. A third browser in a different room should see none of these.
- Meet at all three stops. Confirm both screens advance together and neither advances while one player is absent.
- Try listening first with the mic off. Verify speech in both directions, then mute and leave voice. Repeat across Wi-Fi and mobile data to check relay coverage.
- Leave the room on both devices and check that the expired code no longer works.

### Repeat the two-browser check

Run `npm test` for routing, room isolation, checkpoint, permissions and other regression checks. For the optional browser check, make Playwright and Chromium available on your test machine. Run from the repository root with the normal public `play/index.html` build.

```sh
CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-browser.cjs --walk
CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-browser.cjs --public --reconnect
CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-feedback.cjs --public --era
```

This opens the packaged game in two isolated touch-enabled profiles and uses Chromium's synthetic audio input. It measures audio from the **remote** stream in both directions, checks silence after mute and tests recovery. Use `--meet` for a shorter check of both avatars at Gate 1. The optional `--walk` runs both auto walks and waits for the shared checkpoints. Direct local voice is the default for this check. Supply `CAMPUS_ICE_SERVERS` and your test TURN settings if the browser cannot make direct connections. Keep `CAMPUS_PUBLIC_ORIGIN` unset for this local check.

The separate `friends-feedback.cjs` check uses one touch-enabled browser and a second chat connection. It alternates a synthetic microphone between silence and sound, checks the pulse and unread indicators, and optionally checks switching to 2126 and back plus the original map. Omit `--public` to exercise the direct microphone path in a private room.

### Check a running HTTPS deployment

Use `--public` for the no-code entrance. On localhost it also checks individual mute, room chat and server audio. On a remote host the public check only joins and leaves so it sends no test messages or speech to visitors. Run this two-player check while the public campus is empty.

Run these only against your own host. The first command checks HTTPS, model delivery, WSS, two players, chat and a checkpoint. It disconnects one player and checks that the same player returns with voice off. The second command also checks the invitation link, draft preservation and the audio received after manually turning the mic back on.

```sh
node scripts/qa/friends-https.mjs https://your-campus-host.example
CAMPUS_TEST_ORIGIN=https://your-campus-host.example CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-browser.cjs --reconnect --meet
CAMPUS_TEST_ORIGIN=https://your-campus-host.example CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-browser.cjs --reconnect --meet --server-audio
```

The third command checks the live playback mix in both directions after switching to server audio. On two phones, start one on Wi-Fi and the other on mobile data. Join the same room, exchange messages, then test each mic separately. Switch off Wi-Fi on the first phone during the walk. If the connection drops, check that the original nickname and checkpoint return and voice stays off. Choose your voice mode again and tap **Turn mic on** to resume.

### Repeat the server benchmark

From the repository root after `npm ci`, run the commands below individually. Each starts and closes its own loopback server. No external account, relay or microphone is needed.

```sh
node scripts/qa/friends-benchmark.mjs
node scripts/qa/friends-benchmark.mjs --legacy
node scripts/qa/friends-benchmark.mjs --capacity
```

The standard run uses ten six-player rooms. Each round runs 24 steps and waits until every participant has the correct positions. The first round moves one player per room and the next moves all six. The `--legacy` flag requests full snapshots on the same server. The optional `--capacity` check opens 100 rooms with 600 local connections and requires enough file descriptors. These short checks measure application payloads. They exclude transport overhead and audio media and do not predict production capacity.

| Movement over 24 steps, 60 clients | Full snapshots on dd6f00d | Compact updates | Reduction |
| --- | ---: | ---: | ---: |
| One player moving per room | 1,851,360 B | 107,220 B | 94.2% |
| Six players moving per room | 1,859,460 B | 362,700 B | 80.5% |

The hosted build transferred 7,323,580 bytes for the initial gzip page and model, down from 10,232,191 bytes at `abb7c98` (28.4% less). The student model accounts for 3,465,358 bytes, down from 6,374,129. These figures exclude optional assets requested later. With a warm cache and an unchanged build, the HTML response was 304 with no body and Chromium could reuse the model. See the [student model checks and Gate 1 timings](STUDENT-STARTUP.md) for the render comparison and variability across cold starts.

The game requests `moves-v1` on connection. Entry, departure, voice changes and new checkpoints still send a complete room state. Movement updates carry only changed slots and the players at the current stop. The server checks arrivals with the original coordinates before rounding positions for display. When a browser falls behind, the server skips stale movement frames and sends the latest complete state when the socket drains. Sustained congestion can disconnect that browser. Older browsers running the previous game still receive full snapshots.
