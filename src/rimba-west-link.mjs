// The 27 July 2026 campus diagram gives the connection toward DK 1–8;
// these walkable game-space points are not a geographic alignment survey.
export const RIMBA_DK_PATH=Object.freeze([
 [-120.36,18.891],[-120.36,11.9],[-120.36,3.52],[-120.36,.34],
 [-122.40,.34],[-122.40,-19.20],[-123.65,-20.65],[-132.60,-22.44],[-145,-22.44]
].map(Object.freeze));
export const DK_WALK_VIEW=Object.freeze({p:RIMBA_DK_PATH.at(-2),yaw:Math.PI/2,pitch:.028});
