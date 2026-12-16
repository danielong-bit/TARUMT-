/**
 * East KL is a lower campus, not a single floor. See EAST-TERRACES.md.
 * Approximate terrace values are intentionally rounded/compressed from the
 * terrain samples; the break-lines below fit the *game* footprint, not a survey.
 */
export const EAST_LEVELS=Object.freeze({north:-3.03,middle:-4.16,south:-5.28});
export const EAST_REFINEMENTS=Object.freeze([
 {x:280.9,z:-37.85,w:5.5,d:5.1},  // shoulders of the upper café walk
 {x:317.3,z:-27.95,w:26.6,d:7.5}, // intermediate junctions
 {x:342.6,z:-32.1,w:7.0,d:5.6},  // SE / SF and roof seam
 {x:334.63,z:-45.49,w:2.15,d:.83}, // SE rear doorway
 {x:338.4,z:-44.5,w:41.6,d:5.9}
]);
const c=Math.cos(.151),s=Math.sin(.151);
const mix=(a,b,t)=>a+(b-a)*t;
const clip=t=>Math.max(0,Math.min(1,t));
function smooth(t){t=clip(t);return t*t*(3-2*t);}
function run(x,from,to){
 const t=clip((x-from)/(to-from));
 return t*(.76+.24*t*(3-2*t));
}
const {north:N,middle:M,south:S}=EAST_LEVELS;
/**
 * Feed both the visible terrain AND the mover this profile. Returning the input
 * outside the small rectangle is intentional; the main DEM owns the hillside,
 * the hostel, the road through the arrival and the rest of the campus.
 */
export function eastTerraceHeight(x,z,underlying){
 if(x<237||x>383||z< -81||z>31||underlying===null)return underlying;
 const mask=smooth((x-237)/24)*smooth((383-x)/22)*smooth((z+81)/18)*smooth((31-z)/18);
 // Short western bank alongside SB; a longer, two-part descent follows the
 // covered walk from SC to the junction, then towards the south court.
 const bank=mix(N,S,run(z,-40.35,-35.30));
 const cafe=mix(N,M,run(z,-39.45,-31.70))+(S-M)*run(z,-28.18,-23.86);
 const west=mix(bank,cafe,smooth((x-278.15)/5.50));
 // SD and SE are parallel on the July diagram. Use their shared long-axis
 // projection, not a north/south rectangle that would shear the SE windows.
 const v=(x-335.478)*s+(z+39.814)*c;
 const f=clip((x-336.2)/9.92);
 const start=9.76-3.34*f, end=16.91-8.34*f;
 const east=mix(N,M,run(v,-8.38,-6.21))+(S-M)*run(v,start,end);
 return mix(underlying,mix(west,east,smooth((x-303.7)/13.85)),mask);
}
