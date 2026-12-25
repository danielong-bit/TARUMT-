import {roadWriter,frame} from './campus-packs/campus-road-geometry.mjs';
import {librarySteps,libraryRamp} from './overview/arena-access.mjs';
import {terraceStairs} from './overview/library-terrace.mjs';

export const libraryLinkRoads=[['walk',librarySteps,1.9,'library-steps'],['walk',libraryRamp,1.94,'library-ramp']];

// Install after grading. Do not apply a second terrain offset to the landing.
export function installLibraryLink(T,api,level){
 const group=new T.Group();
 group.name='Block M · Library hillside path';
 api.scene.add(group);
 const writer=roadWriter(T,{scene:group,lite:api.lite},{cell:32});
 const box=(x,y,z,w,h,d,c)=>writer.box(frame([x,z]),0,0,y,w,d,h,c,1);
 const face=(a,b,c,d,color)=>writer.face([a,b,c,d],color,1);
 terraceStairs({roads:libraryLinkRoads},box,face,level,api.support,api.block);
 // Pave the lower approach on the natural grade, ending on the road shoulder.
 const [,foot,corner]=librarySteps;
 function path(a,b,dx,dz){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.35);
  function edge(i,s){
   const x=a[0]+(b[0]-a[0])*i/n+dx*s,z=a[1]+(b[1]-a[1])*i/n+dz*s;
   return [x,level(x,z)+.052,z];
  }
  for(let i=0;i<n;i++)writer.face([edge(i,-1),edge(i+1,-1),edge(i+1,1),edge(i,1)],0xc9bfaf);
 }
 path(foot,[corner[0],corner[1]+.96],.96,0);
 path([corner[0]+.96,corner[1]],[-33.15,corner[1]],0,-.96);
 return writer.finish();
}
