# TAR UMT KL · Arena west game-stair handrails (C2)

The existing playable Arena west return stair is an illustrative game
connection from Bayu Walk to Sky Field, not a claim about the real building.
At the centre of its first flight (x −22.06, z 12), a 0.59-unit right strafe
previously travelled to x −21.47 and the player's horizontal radius
overlapped the visible rail by 0.139 units. This is a local collision
mismatch, not a camera clipping or unstable stair reported elsewhere.
The original automated test passed the central stair route because
it never pressed sideways against a handrail.

Use the existing enclosure helper to fit a 0.053-wide collider along each
of the 24 authored side rails, following the same X/Z and individual
flight height ranges. No mesh, tile, step pitch, landing, support ID,
teleport or material changed. The old bottom landing still crosses at
0.039 game units to the first slope without a gap, and ±0.34 game units
remain clear inside the normal route. All 24 rail positions in both
detail tiers now block lateral entry and retain their flight support.
The targeted test fails at the first flight on the old source. Original
ground, Sky Field, return stair and apron checks and 427 full tests pass.
