# Work Package B · Gate identity

## Findings before change

The [university list effective 17 March 2026](https://www.tarc.edu.my/dsa/secutiry-services/)
distinguishes the main Gate 1 from Arena Gate 1. It names Gate 2 (CITC),
Gate 3 (Red Bricks), Gate 4 (CECE), Gate 5 (Hostel), Gate 7 (East Campus)
and Gate 8 (East–West access); it separately lists Gate 9, and does not
list Gate 6. The July [campus plan](https://www.tarc.edu.my/kl/KLCampusMap.pdf)
does mark Gate 6. Omission does not mean its physical marker was wrong.
The [vehicle pass page](https://www.tarc.edu.my/dsa/a/vehicle-entry-pass/application-for-vehicle-entry-pass-for-car-and-motorcycle/)
describes LPR at the main entrance and Gate 8. Treat “Hostel Gate” there
as its administrative alias, not a reason to rename or move Gate 5.
No schedule has been turned into gameplay restrictions.

**VERIFIED:** The [2026 main-gate photo](https://commons.wikimedia.org/wiki/File:260630_-_Main_Entrance.jpg)
shows the canopy, sign and separate guard booth. The mounted local
crest raster already uses the university emblem; [university crest
reference, PDF p. 9](https://www.tarc.edu.my/convo/img/CONVO-POSTGRAD%20DIPLOMA%20JUL%2024.pdf#page=9)
confirms book, microscope, abacus, HE/key, gears and bunga raya.
Do not replace this with a new logo, recolor the environment, or add
Chinese lettering onto a photographed main plaque which does not show it.
The AED map legend marks the Main Gate and East Campus guardhouses,
not a cabinet's exact wall. The historical [East Campus panorama](https://www.tarc.edu.my/kl/virtual-tour/east-campus/)
is approach evidence, not a contemporary survey of the booth, AED or
barrier equipment. No newly guessed exact cabinet or cabinet label.

**Confirmed game mismatch:** the existing secondary verge markers have a
number but do not carry the known destination label. Gate 3 already says
Red Bricks and main Gate 1 already has its own facade and booth. Add the
verified district descriptors to the *existing in-game plaques* at 2, 4,
5 and 7. This is player wayfinding, not a claim about literal street
sign text. Keep both faces, dimensions, posts and all existing routes and
arrival poses. Leave Gate 6 number-only. Do not model Gate 8, Gate 9,
Arena Gate 1 guard structures or a new Gate 7 booth from operating rules;
their exact visible geometry is not confirmed.

## Validation

11 separate gate/mark/rotation/headroom and Gate 7 arrival tests passed in
the independent review. `npm test` was 417/417. Vite build, packing and
`play/index.html` comparison passed for this scoped checkpoint. The gate
centres, culling settings, colliders and map arrivals were not edited.
