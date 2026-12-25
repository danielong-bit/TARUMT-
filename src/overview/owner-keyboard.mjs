// Only explicitly keyboard-activated owner workspace shortcuts hand focus to
// the new tool. Pointer behavior and native dialog focus restoration remain.
const targets={models:'part',align:'sat-opacity',explore:'stage'};
export function focusOwnerTool(el,id){
 const target=targets[id],node=target&&el(target);
 if(!node||node.disabled||!node.getClientRects().length)return false;
 node.focus({preventScroll:true});return true;
}
