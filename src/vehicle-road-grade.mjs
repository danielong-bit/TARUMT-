// Local smooth road cross-sections. Keep campus elevation and real uphill
// transitions; remove the artificial sideways bank from the drivable lane.
import {smooth} from './grade-field.mjs';
// These axes follow the actual straight parts of the TTSS return and
// eastern public carriageway. No nearest-polyline discontinuities at bends.
export function vehicleRoadGrade(x,z,y){
 // TTSS south return: preserve the two endpoints, reduce the crossfall.
 if(x>-125&&x<-86&&z>50&&z<69){
  const along=smooth((x+125)/9)*smooth((-86-x)/9);
  const across=1-smooth((Math.abs(z-59.5)-2.8)/6);
  const h=-3.67+.61*smooth((x+118)/21)+.37*smooth((x+98)/14);
  y+=(h-y)*along*across;
 }
 // East public road: gentle longitudinal climb, no sideways tilt in the lane.
 // Feather broadly into the surrounding existing terrain.
 if(x>215&&x<326&&z>-2&&z<83){
  const X=x-265,Z=z-39,along=X*.8660254-Z*.5,across=X*.5+Z*.8660254;
  const mask=smooth((along+28)/10)*smooth((47-along)/14)*(1-smooth((Math.abs(across)-6.3)/8));
  const h=-8.30+3.36*smooth((along+16)/46);
  y+=(h-y)*mask;
 }
 // Same datum as the existing bus platform, including the full road width.
 // A gentle western shoulder and both longitudinal ends preserve the bank
 // and existing nearby road/footpath levels.
 const bay=smooth((x+91.3)/4.5)*smooth((-77.8-x)/2.2)*smooth((z-56)/8)*smooth((108-z)/10);
 if(bay>0)y+=(-2.56-y)*bay;
 return y;
}
