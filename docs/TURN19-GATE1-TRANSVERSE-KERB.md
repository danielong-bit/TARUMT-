# Gate 1: the main public street's campus-side asphalt edge

V7 fixed two shoulder gaps west of KL162, but the older transverse road in front
of the entrance uses a separate mesh. During the follow-up audit, the paved road
edge and the campus-side kerb did not meet along portions of the street. In the
model at local station 28, for example, the asphalt formerly began at about
15.08 on the cross section, but the front face of the kerb was about 14.60.

The street mesh now meets the existing campus-side kerb, with a small hidden lap
below the concrete. Road centerline, lane markings, opposite edge, ground
profile, station, gate opening, vehicle entries and collision all retain their
existing positions. This fixes a seam between two existing game surfaces, not
a survey-based change to the width of the real street.

The regression samples the campus-side edge at 0.09-unit intervals and verifies
that the gate apron stays outside the road. Existing road clearance, far-side
geometry and gate-walk tests stay in place. A previously blocked diagonal from
the gate to the station remains unsuitable as evidence of a real walking path.
