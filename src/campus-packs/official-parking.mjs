// Official July 2026 campus schematic, page 1. seq is the filled vector's
// display-list index; vertices converted uniformly to the existing 1900-wide
// mapRoad diagram frame. Not geodetic surveys or real-world bay counts.
import { LOT_PLANS, bayCorners } from './official-parking-layout.mjs';
import { mapRoad } from './campus-road-plan.mjs';
const parcels = [
  [3,"staff","Block B / Block C","registered",[[506.31,680.93],[421.91,680.93],[421.91,718.49],[506.31,718.49]]],
  [23,"staff","North campus staff","registered",[[406.57,319.0],[613.71,319.0],[613.71,328.07],[613.71,341.66],[613.71,353.32],[613.71,366.27],[613.71,374.04],[513.98,374.04],[513.98,361.09],[406.57,361.09],[406.57,341.02]]],
  [171,"staff","TTSS / CITC","registered",[[401.46,807.84],[472.42,804.6],[472.42,961.93],[459.63,976.18],[460.27,974.88],[459.0,958.05],[451.33,945.57],[444.33,936.03],[438.61,930.06],[434.79,928.27],[374.6,928.27],[365.65,900.42],[374.33,880.43],[380.42,863.85],[384.39,848.07],[386.75,830.5]]],
  [174,"student","Pool west / UA","registered",[[735.19,412.88],[815.74,412.88],[815.74,392.17],[888.62,392.17],[888.62,260.08],[763.32,260.08],[762.04,306.7],[735.19,323.53]]],
  [180,"student","Arena north / Club House","registered",[[735.19,423.24],[952.56,423.24],[952.56,494.46],[794.0,494.46],[779.83,483.49],[766.55,474.76],[752.3,467.15],[735.19,459.5]]],
  [185,"student","Hostel road west","registered",[[1273.42,573.19],[1298.59,582.04],[1315.56,587.7],[1352.7,456.92],[1330.44,434.43],[1327.24,392.16],[1295.84,392.16],[1295.84,477.32]]],
  [192,"student","East Campus perimeter","registered",[[1786.33,619.15],[1822.53,621.06],[1840.31,573.42],[1847.02,514.67],[1831.64,455.81],[1783.16,407.84],[1858.09,299.73],[1842.21,287.67],[1766.01,399.43],[1745.05,426.74],[1758.22,432.56],[1770.61,440.28],[1782.13,451.23],[1792.68,466.74],[1794.97,471.41],[1798.52,479.02],[1802.0,486.69],[1804.11,491.51],[1811.53,512.61],[1811.93,539.37],[1803.98,574.1]]],
  [193,"student","Sri Rampai approach","registered",[[1812.37,265.44],[1736.16,377.21],[1715.84,405.15],[1731.72,417.21],[1752.04,389.27],[1828.24,277.51]]],
  [195,"motorcycle","South junction motorcycle parking","registered",[[1105.36,741.87],[984.52,756.04],[1017.77,771.58],[1029.92,796.18],[1130.29,795.54],[1122.62,781.94],[1116.23,767.77]]],
  [354,"student","Block K student parking","registered",[[64.22,441.71],[198.88,297.84],[233.12,330.71],[98.46,474.58]]],
  [356,"student","East Campus entry approach","registered",[[1325.29,609.07],[1334.59,574.03],[1344.01,537.09],[1353.47,499.5],[1358.0,480.09],[1360.54,469.73],[1361.82,464.54],[1362.41,462.59],[1363.01,460.64],[1379.98,465.62],[1396.25,469.86],[1361.01,619.0],[1343.15,614.03]]],
  [602,"staff","Main Library","existing-context",[[628.68,391.18],[716.31,391.18],[716.31,457.22],[628.68,457.22]]],
  [891,"staff","Block D north","registered",[[359.26,402.52],[430.86,402.52],[430.86,462.09],[359.26,462.09]]],
  [894,"staff","Block C east","footprint-conflict",[[519.09,608.42],[483.29,608.42],[483.29,627.84],[519.09,627.84]]],
  [896,"staff","Block D east","footprint-conflict",[[430.86,516.48],[404.01,516.48],[404.01,535.9],[430.86,535.9]]],
];
// Retain the existing eastern lamp pad within parcel 185. Never paint over a
// pole base or move its photo-fitted streetlight to make the map look neater.
const [lampX,lampZ]=mapRoad(1315,461);
const lampPad=[[-.55,-.55],[.55,-.55],[.55,.55],[-.55,.55]].map(([x,z])=>[x+lampX,z+lampZ]);
// These three parking parcels straddle real roads, fixtures or existing deck.
// Paint ONLY their independently confirmed bare-soil interior; retain the full
// PDF polygon separately as reference. These are conservative partial extents,
// not new building/road geometry or a claim about the number/layout of bays.
const interior=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
const clearCore={
  3:interior(427,693,491,713),
  171:interior(397,831,419,907),
  174:interior(773,293,845,387)
};
// A separate conservative west strip in the same Pool/UA parcel. The full
// rendered 24 Dec census found unoccupied exposed soil here, west of the
// existing curb; the official plan supplies the parking use. No bay or new
// vehicle entry is inferred. Keep the original sourcePolygon unchanged.
const supplemental={174:[interior(745,331,767,407)]};
export const OFFICIAL_PARKING = parcels.map(([sourceSeq,kind,name,handling,uv])=>({
  sourceSeq,kind,name,handling,sourcePolygon:uv.map(p=>mapRoad(...p)),
  polygon:(clearCore[sourceSeq]??uv).map(p=>mapRoad(...p)),extraPolygons:(supplemental[sourceSeq]??[]).map(ring=>ring.map(p=>mapRoad(...p))),holes:sourceSeq===185?[lampPad]:[]
}));

export const parkingRings=lot=>[lot.polygon,...(lot.extraPolygons??[])];

export function parkingContains(poly,x,z) {
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const [a,b]=poly[j],[c,d]=poly[i];
    if ((b>z)!==(d>z) && x<a+(z-b)*(c-a)/(d-b)) inside=!inside;
  }
  return inside;
}
export function parkingStrokes(){return Object.fromEntries(LOT_PLANS.map(p=>[p.id,p.bays.flatMap(b=>{const [a,c,d,e]=bayCorners(b);return [[a,c],[c,d],[d,e]];})]));}
