// The Arena's exact ground origin is a shared vertex of large coplanar
// triangles. Actual WebGL software rendering at that singular camera
// coordinate can drop/flatten visible floor fragments. A one-millimetre
// render-only offset avoids the singularity without moving the player,
// support, collision or authored surface, and is zero everywhere else.
export function groundOriginCameraBias(x,z,ground=true){
 return ground&&Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<1e-5&&Math.abs(z)<1e-5 ? .001 : 0;
}
