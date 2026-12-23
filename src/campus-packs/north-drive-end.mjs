// Official KL sheet, white roadway fill #25, commands 87–88. The curve is
// narrower than the existing game's drive, not another roundabout or a road.
const cx=-110.657, cz=-121.871, r=2.075, seam=-121.72;
export const northDriveEnd=Object.freeze([
 [cx-r,seam],
 ...Array.from({length:13},(_,i)=>[cx-r*Math.cos(Math.PI*i/12), cz-r*Math.sin(Math.PI*i/12)]),
 [cx+r,seam]
].map(Object.freeze));
export function drawNorthDriveEnd(w){
 const hub=[cx,seam];
 // A fan matches the real bed index; each triangle stays inside the boundary.
 for(let i=1;i<northDriveEnd.length;i++)
  w.top([hub,northDriveEnd[i-1],northDriveEnd[i]],.066,5856091);
}
