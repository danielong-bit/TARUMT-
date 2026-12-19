import {groundData} from './ground-data.mjs';
import {campusProfile,groundGradeRefinements} from './campus-height.mjs';

// The profile uses the same elevation field on both threads. Cuts remove
// triangles here and affect walking support separately on the main thread.
self.onmessage=({data:{cutRects,lite}})=>{
 const data=groundData(campusProfile,{step:lite?5:3.5,cutRects,refineRects:groundGradeRefinements});
 self.postMessage(data,[data.position.buffer,data.uv.buffer,data.color.buffer,data.index.buffer]);
};
