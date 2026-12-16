# DK 2 · representative lecture hall

This is a teaching-room study for a game, **not a verified DK 2 interior or a route to use on campus**. The [KL campus plan](https://www.tarc.edu.my/kl/) supplied for this build (PDF dated 27 July 2026) places the numbered theatres in north-to-south pairs 6/7, 5/8, 2/3 and 1/4. The [older DK 2 side panorama](https://www.google.com/maps/@3.2160249,101.7259879,0a,97.3y,0.74h,88.53t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDE8OvmPQ!2e10?source=apiv3) supports brickwork and dark blue fascia, not the internal configuration.

The School of Architecture's [Facilities & Resources](https://sites.google.com/tarc.edu.my/tarumt-iaexternalexaminervisit/facilities-resources) links to [an unnamed lecture hall](https://photos.google.com/share/AF1QipPVUm9Cdf5a67Gm-RU4JsicgWK1kVscXj2OnhSIh0lnVrNxZZ756I6kcCupsUPk5Q/photo/AF1QipNP1A1mtPDJogB8IX46P2O3ruNyMXBy8HwP5VY3?key=QXdjRy1pT3ZzN2NFakNyRmJ5VEt6b1kzVWt5ZGVn), labelled 16 June 2020. The reference shows a raised rear seating bank, an open strip across the room, linked multicolour plastic seats with slots in the backs and folding black writing tablets, blue corner motifs, a ceiling projector and whiteboards. Another [university lecture in 2023](https://www.tarc.edu.my/files/tarc/96AF3FFB-A971-4578-AB59-DED4CDBF8FA7.jpg) shows a **different** room, with lettering on the glass consistent with DK 6: its fan-shaped mural and rows of a single colour have not been attributed to DK 2.

In V7 the existing representative room has a level teaching area, a cross-aisle between rows and six playable risers up to a rear landing. Step count, heights, door locations and the 40 seats are gameplay choices; no public photo or individual is included in the assets. Original 2-D fallback and tested approaches from Red Bricks remain available. No extra transition, teleport, network access or per-frame animation is required.

## Verification

Run `node --test test/dk2-walk.test.mjs test/teaching-courts.test.mjs test/d108-v7.test.mjs test/dtar-porch.test.mjs`. The tests register the campus datum, raycast actual mesh surfaces, check collision contacts, traverse both existing entrances, cross the room and walk up/down all six risers using the V7 controller with lateral offsets for standing and crouched players in both quality modes.

For internal QA, set the correct floor explicitly, not the debug ground under a raised seat bank:

| View | Game x, z | Support | Yaw, pitch (radians) |
| --- | --- | --- | --- |
| Front, facing seats | −157.4806, −27.1846 | dk2-front | 1.5708, 0.028 |
| Back, facing screen | −163.9306, −27.1846 | dk2-landing | −1.5708, 0.13 |
| Mid-aisle, facing diagonally back | −160.4706, −29.6046 | dk2-front | 2.33, 0.10 |
