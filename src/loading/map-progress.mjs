import {LoadingManager} from 'three';

// Reserve the work before parallel requests begin so that the denominator
// cannot jump when the terrain worker finishes before the gate decoder.
export function mapProgress(loading){
 const remaining=new Set(['plan','gate','labels','landscape','terrain','buildings',
  'arena','batches','entrance','camera','graphics','frame']);
 const manager=new LoadingManager();
 manager.onProgress=(_,done,total)=>loading.progress(null,'map',done/total);
 for(const item of remaining)manager.itemStart(item);
 return item=>{
  if(remaining.delete(item))manager.itemEnd(item);
 };
}
