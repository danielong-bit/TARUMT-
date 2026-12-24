import {perimeter,distanceToLine} from './perimeter.mjs';

// Preserve every lamp inside the campus and the immediate public approach.
// Farther district blocks are only context, not a second illuminated city.
export function campusLightWeight(x,z){
 let inside=false;
 for(let i=0,j=perimeter.length-1;i<perimeter.length;j=i++){
  const [ax,az]=perimeter[i],[bx,bz]=perimeter[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
 }
 if(inside)return 1;
 const t=Math.max(0,Math.min(1,(distanceToLine(x,z,perimeter)-18)/24));
 return 1-t*t*(3-2*t);
}
