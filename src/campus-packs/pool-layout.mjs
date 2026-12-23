// Map-scaled footprints and inferred liner depths; not survey measurements.
export const POOL_ORIGIN = [931, 355], DECK_SIZE = [29.62, 22.08];
export const BASINS = Object.freeze([
 Object.freeze({ name: 'main', x: 0, z: 0, w: 10.76, d: 17.48, lanes: 8, floorLanes: 8, depth: 0.96 }),
 Object.freeze({ name: 'west', x: -10.28, z: 5.03, w: 4.12, d: 7.05, lanes: 0, floorLanes: 3, depth: 0.48 })
]);
export const POOL_WATER_Y = 0.018, POOL_DECK_Y = 0.074;
// Public game route (world X/Z), via the existing Block UA portal. Deliberately
// does not send the player straight through the western parking divider.
export const POOL_PARKING_WALK=Object.freeze([
 [46.8,-91],[45.35,-91],[45.35,-115.6],[51.35,-115.6],[60.12,-115.6],
 [60.12,-101.97],[77.42,-101.97],[77.42,-81.77]
].map(Object.freeze));
// Same map transform as world.mjs, independent of heavier renderer imports.
export function poolCuts(map = (x,z) => [(x-725)*.34,(z-625)*.34]) {
 const [X,Z]=map(...POOL_ORIGIN);
 return BASINS.map(({name,x,z,w,d})=>({id:'club-pool-'+name,x:X+x,z:Z+z,w,d}));
}
// Split the deck into disjoint dry cells without overlapping/widening a basin.
export function dryDeckCells() {
 const [W,D]=DECK_SIZE;
 const xs=[-W/2,...BASINS.flatMap(p=>[p.x-p.w/2,p.x+p.w/2]),W/2].sort((a,b)=>a-b);
 const zs=[-D/2,...BASINS.flatMap(p=>[p.z-p.d/2,p.z+p.d/2]),D/2].sort((a,b)=>a-b);
 const cells=[];
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++) {
  const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;
  if(BASINS.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))continue;
  cells.push([xs[i],zs[j],xs[i+1],zs[j+1]]);
 }
 return cells;
}
