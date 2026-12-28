import {prepareGroundAttributes} from './ground-bounds.mjs';
import {prepareParkingGround} from './campus-packs/parking-ground.mjs';
import {groundData} from './ground-data.mjs';
import {campusProfile,groundGradeRefinements} from './campus-height.mjs';

// The profile uses the same elevation field on both threads. Cuts remove
// triangles here and affect walking support separately on the main thread.
self.onmessage=({data:{cutRects,lite}})=>{
 const terrain=groundData(campusProfile,{step:lite?5:3.5,cutRects,refineRects:groundGradeRefinements});
 const data=prepareParkingGround(terrain,campusProfile);
 prepareGroundAttributes(data);
 const transfer=[data.normal.buffer,data.position.buffer,data.uv.buffer,data.color.buffer,data.index.buffer];
 if(data.parking)transfer.push(data.parking.mask.bytes.buffer);
 self.postMessage(data,transfer);
};
