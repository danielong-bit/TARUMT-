# V19 prototype: Arena L6 to Gate 1
The desktop menu adds an opt-in flight. Nothing about the standard gate route,
world coordinates, terrain, station locations, building positions, or shaders
is changed. The original present / aftermath and Afterglow controls still act
normally outside this flight. Inside the slice, the existing present daylight
branch is used with rooftop dusk clouds disabled. T returns to the ordinary
look after landing. This is one local daylight prototype, not a new weather system.

Controls: WASD steers in the current view direction; mouse looks; Space/E rises
and Q lowers; release to brake smoothly. P/Esc pauses, G shows the guide.
Ascend above the safety net and roof before crossing. The Gate 1 landing label
appears in view; descend into the apron, then WASD walks normally. Leaving the
slice via normal menu teleport or a guide destination cancels the flight.

The route is intentionally bounded in X/Z, altitude and the two low-altitude
columns. Existing finite collision volumes and small substeps protect the
airborne route; the original standing foot/collider solver confirms the landing.
The gatehouse and traffic lanes are outside the permitted touchdown column.
Do not treat this as guaranteed unrestricted flight or a survey of the campus.

Reference: [Arena aerial](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg)
and [Gate 1 front](https://commons.wikimedia.org/wiki/File:260630_-_Main_Entrance.jpg),
photographs by Aiweny. The images support the track and pitch, rooftop fence,
pale curving Arena facade, offset oval gate canopy, central booth and apron.
They are not exact position/elevation surveys; no photos were embedded.
