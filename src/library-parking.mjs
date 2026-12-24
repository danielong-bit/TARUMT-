// These are the existing photo-fitted east Library strips in local (u,v)
// coordinates, not the entire grey parcel on the University's schematic.
// Share them between emitted physical pavement and the two campus maps.
export const LIBRARY_PARKING=Object.freeze({near:25,far:49.4,inner:3.39,outer:7.55,paintInner:3.49,paintOuter:7.5});
export const libraryBayCenters=Object.freeze([26.7,29.35,32,34.65,38.9,41.55,44.2,46.85]);
export const libraryBayLines=Object.freeze([...libraryBayCenters.map(v=>v-1.325),35.975,48.175]);
export function libraryParkingBands([x,z]){
 const {near,far,inner,outer,paintInner,paintOuter}=LIBRARY_PARKING;
 return [-1,1].map(side=>{
  const at=(u,v)=>[x+v,z-side*u];
  return {side,polygon:[at(inner,near),at(outer,near),at(outer,far),at(inner,far)],
   markings:[...libraryBayLines.map(v=>[at(paintInner,v),at(paintOuter,v)]),[at(3.525,25.375),at(3.525,48.175)]]};
 });
}
