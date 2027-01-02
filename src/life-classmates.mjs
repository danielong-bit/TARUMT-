import {CharacterAdapter} from './sandbox/characterAdapter.mjs';
import {yumQueueBeat} from './block-l/service-life.mjs';

// Cast by route, never by distance. Two students passing the camera must
// keep their own identities even when their distance ranking changes.
export function featuredWalker(location,index){
 return index===0&&['Gate 1 · Arena footpath','CITC approach','East Campus walk'].includes(location);
}

export function classmates(){
 const shirts=[0x196568,0x7b3849,0x33518c,0xd09237,0xf1eee6,0x6f518c,0x387450,0x444e65,0xb9572d,0x177692];
 const skins=[0xbf814e,0x975b35,0xde9e69,0xab6742];
 let next=0;
 return {originalHeight:1.84,instantiate(){
  const i=next++;
  const peer=new CharacterAdapter({role:'student',shirt:shirts[i%shirts.length],skin:skins[i%skins.length],hair:i%3?0x241917:0x10131a});
  peer.root.name='Campus classmate';
  return {peer,wrapper:peer.root,clear:()=>peer.dispose()};
 }};
}

export function updateClassmate(peer,slot,{activity,t,reduce,d,fresh,inView,elapsed,moving,pace,look}){
 if(fresh)slot.pending=0;
 slot.pending=Math.min(.25,slot.pending+elapsed);
 if(!fresh&&(!inView||slot.pending<(d>28?1/16:d>14?1/30:0)))return;
 const dt=slot.pending;
 slot.pending=0;
 const queue=activity?.kind==='queue'?yumQueueBeat(activity,t,reduce):null;
 const chat=activity?.kind==='talk'||queue?.lift>.4;
 if(chat&&!reduce)peer.play('Chat',true);
 else if(peer.animation.held)peer.play('Idle');
 peer.update(dt,moving?pace:0,look);
 slot.standWeight=moving?0:1;
 return queue?.action;
}
