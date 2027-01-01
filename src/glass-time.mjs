export function glassTime(hour){
 const tone=hour>=8&&hour<17?'day':'night';
 const root=document.documentElement;
 if(root.dataset.glass!==tone)root.dataset.glass=tone;
}
export function shortArrival(name){
 if(/^gate 1( |$)/i.test(name))return 'Gate 1';
 return name.replace(/^TAR UMT\s*[·–-]?\s*/i,'').replace(/^Gate 1\s*(?:·\s*)?(?:Main Entrance|Main Gate)$/i,'Gate 1')
  .replace(/^Arena\s*·\s*Main Entrance$/i,'Arena');
}
