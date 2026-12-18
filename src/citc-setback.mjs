// Game fit to put the CITC portico behind and separate from the fixed
// Jalan Malinja Gate 2 shelter. Not a measured campus offset.
export const CITC_ORIGINAL=Object.freeze([-123.42,122.74]);
export const CITC_SETBACK=Object.freeze({x:-5.6,z:-2.4});
export function citcInset(x,z,enabled=true){
 return enabled?[x+CITC_SETBACK.x,z+CITC_SETBACK.z]:[x,z];
}
