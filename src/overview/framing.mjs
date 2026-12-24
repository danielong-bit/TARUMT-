import {perimeter} from './perimeter.mjs';
import {campusProfile as ground} from '../campus-height.mjs';

// Fit the actual fence to the vertical field of view, including perspective
// foreshortening. The eastern lots are farther from the camera than Gate 2.
export function campusFrame(w,h){
 const a=w<h*.84?-1.48:-.095,t=w<h*.84?1.13:.94,c=Math.cos(a),s=Math.sin(a),ct=Math.cos(t),st=Math.sin(t);
 const half=Math.tan(Math.PI*17/180),aspect=w/h;
 const safeH=Math.max(.49,1-2*Math.min(w<680?151:112,h*.22)/h);
 const safeW=1-2*Math.min(62,w*.065)/w;
 const points=perimeter.flatMap(([x,z])=>[0,13].map(y=>[x*c-z*s,x*s+z*c,ground(x,z)+y-5]));
 let u=77*c,v=77*s,d=600;
 for(let i=0;i<6;i++){
  // Limit the projection of each point to the screen's usable rectangle.
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  d=0;
  for(const [px,pz,y] of points){
   const l=px-u,b=pz-v;
   d=Math.max(d,b*ct+y*st+Math.max(Math.abs(l)/(half*aspect*safeW),Math.abs(b*st-y*ct)/(half*safeH)));
  }
  for(const [px,pz,y] of points){
   const depth=d-(pz-v)*ct-y*st,x=(px-u)/depth,z=((pz-v)*st-y*ct)/depth;
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
  }
  u+=(left+right)*d/2;v+=(top+bottom)*d/(2*st);
 }
 return {x:u*c+v*s,z:v*c-u*s,d,a,t,height:5};
}

// A lower, oblique view for entering the game. The full perimeter fit remains
// available at every aspect ratio via the map button or X.
export function entranceFrame(w,h){
 const portrait=w<h*.84;
 return portrait?{x:-12,z:3,a:-.46,t:.41,d:315,height:10}:
  {x:-23,z:0,a:-.62,t:.224,d:Math.max(232,Math.min(302,393*h/w)),height:10};
}
