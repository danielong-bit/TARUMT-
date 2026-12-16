import {LIBRARY_ANCHOR} from './campus-library.mjs';
import {LIBRARY_FORECOURT} from './library-entry-grade.mjs';

// A local morning walk rather than relighting every campus district.
export const librarySun=Object.freeze({x:76,y:22,z:37,color:'#ffd39b'});
export function libraryMorningWeight(x,z){
 const [a,b]=LIBRARY_ANCHOR;
 const d=Math.hypot((x-(a+16))*.78,(z-b));
 const t=Math.max(0,Math.min(1,(29-d)/17));
 return t*t*(3-2*t);
}
// Surface height follows the rigid stone apron, not the grass DEM beneath it.
const [a,b]=LIBRARY_ANCHOR;
export const libraryRainPools=Object.freeze([
 {x:a+22.62,z:b+3.05,w:1.55,d:3.18,above:.061},
 {x:a+22.94,z:b-4.25,w:1.07,d:1.64,above:.057},
].map(pool=>Object.freeze(pool)));
export function rainFitsForecourt({x,z,w,d}){
 const {near,far,width}=LIBRARY_FORECOURT;
 return x-a-w/2>near&&x-a+w/2<far&&Math.abs(z-b)+d/2<width/2;
}
