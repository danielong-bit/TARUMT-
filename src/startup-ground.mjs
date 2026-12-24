import GroundWorker from './ground.worker.mjs?worker&inline';
import {entryCuts} from './block-l/front-pocket.mjs';
import {riseWest,riseYard} from './block-l/placement.mjs';
import {WEST_CUT} from './west-grade.mjs';
import {poolCuts} from './campus-packs/pool-layout.mjs';

// Start while the browser decodes images. A map with different openings
// must use its actual cuts instead of a speculative ground mesh.
export function startGround(lite){
 const cutRects=[...entryCuts,riseWest,riseYard,WEST_CUT,...poolCuts()].map(({x,z,w,d})=>({x,z,w,d}));
 let worker;
 try{worker=new GroundWorker();}catch{return ()=>null;}
 let stop;
 const ready=new Promise(resolve=>{
  stop=data=>{worker.terminate();resolve(data);};
  worker.onmessage=e=>stop(e.data);
  worker.onmessageerror=()=>stop(null);
  worker.onerror=e=>{e.preventDefault();stop(null);};
  try{worker.postMessage({cutRects,lite});}catch{stop(null);}
 });
 return async actual=>{
  if(actual.length!==cutRects.length || !cutRects.every(a=>actual.some(b=>a.x===b.x&&a.z===b.z&&a.w===b.w&&a.d===b.d))){
   stop(null);return null;
  }
  // Slow devices may still be computing. Avoid cancelling a healthy
  // worker and repeating the entire job on the UI thread after two seconds.
  const timer=setTimeout(()=>stop(null),15000);
  try{return await ready;}finally{clearTimeout(timer);}
 };
}
