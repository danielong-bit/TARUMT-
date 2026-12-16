# DK 6 · 2023 interpretation

This is an opt-in teaching interior, not a measured plan. The July 2026
KL campus diagram places DK 6 beside DK 7, above DK 5 in the orientation
of the printed diagram. The same game footprint and door centre remain
in use. The other three halls on this court remain exterior models.

## What the references support

* [TAR UC, 30 March 2017](https://www.tarc.edu.my/news.jsp?cat_id=56EBCDAD-D3D4-4D3B-8AC4-44CAF115AE1E&fmenuid=63470210-0077-4156-8326-47DE252878A7&news_id=2B57ECD1-04F4-4B7C-9A6D-708C5D96AA7C)
  explicitly identifies the KL campus DK 6 for the 14 March session.
  See [rear wall](https://www.tarc.edu.my/images/highlightNews/mar17/30-1.jpg),
  [door lettering](https://www.tarc.edu.my/images/highlightNews/mar17/30-2.jpg),
  [aisle, ceiling and rake](https://www.tarc.edu.my/images/highlightNews/mar17/30-3.jpg)
  and [screen with lectern](https://www.tarc.edu.my/images/highlightNews/mar17/30-5.jpg).
* [TAR UMT, 24 April 2023](https://www.tarc.edu.my/news.jsp?cat_id=56EBCDAD-D3D4-4D3B-8AC4-44CAF115AE1E&fmenuid=63470210-0077-4156-8326-47DE252878A7&news_id=D54C8266-6AED-4B9F-A0D8-B03BC5597D55)
  describes a lecture on 13 April. The **photo**, not the article's prose,
  identifies the room: [DK6 appears reversed on the glass doors](https://www.tarc.edu.my/files/tarc/96AF3FFB-A971-4578-AB59-DED4CDBF8FA7.jpg).
  The [reverse view](https://www.tarc.edu.my/files/tarc/04D9D557-5048-4990-9EAF-92E17F4E9ACC.jpg)
  shows the progression of coloured seat bands toward the rear.
* Visible in the two records: horizontal ribs with light uprights, a blue
  graphic band, raked tiled seating with black writing tablets, a glass
  entrance to the audience's left, a freestanding board and teaching console.
  These are not attributes assigned to DK 2 or to every lecture room.

Only original geometry and colours are used. No photos, faces or original slides
are shipped. This is a **compressed six-row, 48-seat interpretation**. The
stylised bands and projection, exact pitches, room axis, aisle/door layout,
seat count and level changes are authored for walking. They establish neither
current seating capacity nor actual entrance or emergency routes. No current
survey or renovation record was found. The second timeline is fiction.

## Joining and testing

Pass `dk6: terrainAvailable` next to `highRelief` in the existing game API.
Both the named support callback and grade support must be available or the
old closed shell is used. No travel node is added implicitly. The optional
game-space arrival tested against the guide contract is:

```js
{ id:'dk6-front', x:-162.5256, z:-60.065, yaw:-1.323, pitch:-.078 }
```

For the player-facing guide use the label **DK 6 · 2023** and detail
**2023 interpretation**, grouped under the existing **DK 1–8** marker.
The rear view is `dk6-landing` at `(-156.8116, -61.115)`, facing the
lectern with yaw +π/2, pitch −0.24. The rear view is for walking, not a
second map landing.

`node --test test/dk6-v7.test.mjs` installs the actual teaching districts.
It checks grade/fallback behaviour, triangle contacts, both aisle climbs,
an approach from DK 2, a standing and crouching sweep in both quality modes,
a connected-room grid, and a reversible guide arrival with a stale-ID check.
The test is a CPU check, not proof of browser performance or real heights.
