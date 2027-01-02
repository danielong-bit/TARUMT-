// Exposure values are in the linear scene, before the ACES curve.
// Use smooth transitions between the four anchor looks.
const stops=[[0,1.21],[5,1.21],[7,1.10],[9,1.075],[12,.962],[14,.962],[16.5,1.025],
 [17,1.045],[18.75,1.10],[21,1.21],[24,1.21]];
export function campusExposure(hour){
 if(!Number.isFinite(hour))return 1.06;
 const h=(hour%24+24)%24;
 for(let i=1;i<stops.length;i++){
  const [end,b]=stops[i];
  if(h>end)continue;
  const [start,a]=stops[i-1],t=(h-start)/(end-start);
  return a+(b-a)*t*t*(3-2*t);
 }
}
