// Only explicitly keyboard-activated owner workspace shortcuts hand focus to
// the new tool. Pointer behavior and native dialog focus restoration remain.
const targets={models:'part',align:'sat-opacity',explore:'stage',metrics:'close'};
export function focusOwnerTool(el,id){
 const target=targets[id],node=target&&el(target);
 if(!node||node.disabled||!node.getClientRects().length)return false;
 node.focus({preventScroll:true});return true;
}

// A secondary modal opened from the hidden Owner Studio dialog should
// return keyboard navigation to that tool's still-visible workspace button.
export function focusOwnerDock(dock,id){
 const node=Array.from(dock?.children??[]).find(b=>b.dataset?.tool===id);
 if(!node||dock.hidden||node.disabled||!node.getClientRects().length)return false;
 node.focus({preventScroll:true});return true;
}
