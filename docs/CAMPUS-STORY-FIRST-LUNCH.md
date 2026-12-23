# Living Campus — First Lunch (romance prototype)

A small, optional story in the existing present-day campus, not a second map.
Yuqing Lin (林雨晴, 21, fictional second-year finance student) is an original
adult persona using the supplied Yuri model temporarily. Other named models
remain ordinary non-romantic campus NPCs.

## Play
- Walk to Main Library's exterior approach; look at Yuqing and press E.
- Discuss her studies and campus life. Distinct topics increase rapport, not repeated clicks.
- Invite her to lunch; walk away from the library toward Yum Yum. The meeting
  changes station when the library is beyond the visible NPC range.
- Find her at the existing dining seat; speak about lunch and another meeting.
  Complete the first-date route with the final choice.
- G opens the normal campus map. Chinese/English dialogue choices and typed
  keywords are local scripted responses, not a networked conversational AI.
- Progress saves locally in the current browser. The options panel allows the
  romance story to be disabled or reset. The 2126 era retains the empty-campus
  presentation. No real student information or dialogue transcripts are stored.

## Interaction verification
The meal furniture uses a low, sight-specific top height (0.86 m above finished
floor) derived from existing modeled table/chair dimensions. Walking colliders
remain unchanged; architectural walls continue to occlude conversations.
The rendezvous switches while the player is out of sight rather than simulating a
continuous cross-campus walk by the NPC. No new campus architecture or lighting.

## Verified in the browser
602 automated tests pass; Vite builds and single-file pack succeed. A desktop
Chromium WebGL run used the existing QA position helpers to approach the library
and dining aisle, then real E inputs and visible dialog buttons to finish the
route. Reload restored the complete state (5/5); no browser errors were reported.
This does not certify the entire walking path, GPU FPS, or real-life architecture.
