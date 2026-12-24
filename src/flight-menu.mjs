// One action/approach contract for both the classic and overview menus.
const selection=(action,icon,label,approach,guided,legacy=false,includeCITC=false)=>Object.freeze({action,icon,label,approach,guided,legacy,includeCITC});
export const flightMenu=Object.freeze([
 selection('flight-start','flight','Cinematic campus flight · 1:35','gate-1',true),
 selection('extended-flight','flight','Extended campus flight · 3m 23s','gate-1',true,false,true),
 selection('legacy-flight','flight','Arena roof flyover · 0:27','arena-roof',true,true),
 selection('manual-flight','path','Free flight','arena-roof',false),
]);
export const flightSelection=action=>flightMenu.find(o=>o.action===action)??null;
export const flightApproach=action=>flightSelection(action)?.approach??action;
