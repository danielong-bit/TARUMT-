import {sportsAt} from './sports-state.mjs';
import {citcFloorCaption} from './campus-packs/citc-coordinates.mjs';
import {scTutorialCaption} from './campus-packs/sc-tutorial.mjs';
import {seStudioCaption} from './campus-packs/se-studios.mjs';
import {resolveCampusZone} from './campus-pack-proof.mjs';

// G announces the destination. Remember its actual ground / room so the next
// periodic check doesn't speak a second name for where the player already is.
export function createWalkCaptions(zones,onWorld,onZone){
 let previous=null;
 function current(p,sports=sportsAt(p)){
  const local=sports?.zone??citcFloorCaption(p.supportId)??scTutorialCaption(p.supportId)??
   seStudioCaption(p.supportId)??resolveCampusZone(zones,p.x,p.z);
  // This pack covers nearly the whole campus, not a place entered on foot.
  return local?.id==='roads-campus'?null:local;
 }
 return {
  arrive(p,label){
   previous=current(p)?.id??null;
   onZone(null);
   onWorld(label,1900);
  },
  sample(p,sports){
   const local=current(p,sports),id=local?.id??null;
   if(id===previous)return;
   previous=id;
   onZone(local?.displayName??null);
  },
  era(after,ms=2000){onWorld(after?'THE AFTERMATH':'THE PRESENT',ms);}
 };
}
