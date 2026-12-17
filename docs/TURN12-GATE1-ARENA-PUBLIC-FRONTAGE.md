# Gate 1–Arena exterior frontage

The user supplied ground/context photo 41963 and circled aerial 41964.
They establish adjacency and ordering: oval Gate 1 canopy and Arena
forecourt, then the Arena-side verge/tree/fence line, then the marked
public bus bay. The low houses are across the carriageway. The photos
do not establish parcel dimensions, door arrangements or exact grades.

Changes:
- Existing public road, dashed centre, BAS bay, Gate 1, Arena geometry,
  movement and V11 lighting retain their previous placement. No traffic
  lanes, gates or crossings were added.
- Extend the pale verge barrier with dark open infill and pale posts,
  keeping the service drive and boarding area separate. Reuse the
  existing fig silhouette for a small local tree batch.
- Carry the house-side pavement off the existing approach around the
  bend, with subdued curbside parking ticks. Six low representative
  houses use varied roof gables and awnings. No inferred store signs or
  inaccessible interiors.
- Grade and render the narrow public strips through the existing grade
  pass. The houses and fencing are shared scene geometry, not duplicate
  Present/Aftermath meshes; no user-facing presentation mode changed.

Tests: new frontage checks cast actual rendered pavement/paint rays,
  exercise movement both ways along both sidewalks, and check clear
  traffic lanes and solid property footprints in both quality tiers.
  These checks prove game-space fit, not field survey accuracy.

Revision 2: eye-level QA caught the doors and porches facing away from
the road. Flip only the facade components; set the parcels back enough
to clear the public walkway. Add a regression check that the rendered
door instances are on the road-facing half, closer to the road than
their house origins.
