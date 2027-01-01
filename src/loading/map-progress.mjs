import {LoadingManager} from 'three';

export const gateProgress=new WeakMap();
const batches=10;

// Reserve the work before parallel requests begin so that the denominator
// cannot jump when the terrain worker finishes before the gate decoder.
export function mapProgress(loading,withWalk=false){
 const remaining=new Set(['plan','gate','labels','landscape','terrain','buildings',
  'arena','batches','entrance','camera','graphics','frame']);
 if(withWalk){
  for(let i=1;i<=12;i++)remaining.add('walk-'+i);
  for(let i=1;i<=batches;i++){
   remaining.add('layout-'+i);
   remaining.add('link-'+i);
  }
  remaining.add('textures');
  remaining.add('gate-frame');
 }
 const manager=new LoadingManager();
 manager.onProgress=(_,done,total)=>loading.progress(null,'map',done/total);
 for(const item of remaining)manager.itemStart(item);
 function finish(item){
  if(remaining.delete(item))manager.itemEnd(item);
 }
 // Count completed tenths of the real shader queue. A retry, empty
 // queue or a restored context cannot make the visible progress regress.
 return (item,fraction)=>{
  if(fraction==null)return finish(item);
  for(let i=1;i<=batches*fraction;i++)finish(item+'-'+i);
 };
}
