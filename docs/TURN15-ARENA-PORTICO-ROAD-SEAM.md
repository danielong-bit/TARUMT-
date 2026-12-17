# Arena inner road: keep portico paint off Jalan Malinja

The [Arena aerial](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg)
shows the inner Arena service road and outer public road are distinct, separated
by a planted verge and footways. This is a model-space repair to duplicated
surface/paint, not a surveyed alignment or reconstruction of the crossings.

Before: the old portico floor/road tail extended out into the later, correctly
positioned public road/walk geometry. A white stop line at (31.76, 44.36)
could show above the public asphalt. One of the inner arrows also continued
below the public footway. The high-relief geometry and park moved separately.

After: truncate the legacy road, kerb and finish geometry at the inner mouth;
trim and re-place the four bay separators and two lane arrows inside the
portico. Keep the service-mouth surface and open travel path. Leave KL162, the
public roads and footway, terrain grade, collision registrations, turn and
teleport paths, shelter, tree/plant beds and both timelines unchanged. The
separate old Wangsa shelter planting and lettering conflict are not part of
this fix.

Regression: Full and Lite mesh rays check no old overlay on the public
carriageway, footway or shelter foot, both arrows and a bay separator remaining,
and 21 surfaced samples of the service mouth without paint or kerb crossing it.
