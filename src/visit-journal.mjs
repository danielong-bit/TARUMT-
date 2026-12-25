// Opt-in, local-only exploration. Stops refer to existing, support-checked
// guide arrivals, not the aerial building pins or a second set of coordinates.
export const VISIT_KEY='tarumt.visit-journal.v1';
export const JOURNAL_STOPS=Object.freeze([
 ['gate-1','Gate 1','Main entrance'],
 ['library','Library','East forecourt'],
 ['yum-yum','Yum Yum','Café and mini-mart approach'],
 ['rimba','The Rimba','Garden walk'],
 ['dtar','DTAR','Covered west entrance']
].map(([key,label,detail])=>Object.freeze({key,label,detail})));
const keys=new Set(JOURNAL_STOPS.map(s=>s.key));
const fresh=()=>({version:1,enabled:false,visited:[]});
function normalize(s){
 if(!s||s.version!==1)return fresh();
 return {version:1,enabled:s.enabled===true,visited:[...new Set(Array.isArray(s.visited)?s.visited.filter(k=>keys.has(k)):[])]};
}
export function makeVisitJournal(storage){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{}}
 let state=fresh(),persistent=!!storage,arrivals=[],available=null;
 try{state=normalize(JSON.parse(storage?.getItem(VISIT_KEY)||'null'));}catch{persistent=false;}
 function save(){
  if(!storage){persistent=false;return;}
  try{storage.setItem(VISIT_KEY,JSON.stringify(state));persistent=true;}catch{persistent=false;}
 }
 function register(nodes,ready=()=>true){
  arrivals=JOURNAL_STOPS.flatMap(s=>{
   const n=nodes.find(n=>n.key===s.key&&Number.isFinite(n.x)&&Number.isFinite(n.z)&&typeof n.supportId==='string'&&n.supportId);
   return n&&ready(s.key)?[{key:s.key,x:n.x,z:n.z,supportId:n.supportId}]:[];
  });
  available=arrivals.map(n=>n.key);
 }
 function snapshot(){return {...state,visited:[...state.visited],available:available&&[...available],persistent};}
 function sample(player,allowed){
  if(!state.enabled||!allowed||!player||!Number.isFinite(player.x)||!Number.isFinite(player.z))return null;
  // Ground-level arrival alone is not sufficient: the live player's support
  // must agree, so flying overhead or another floor is not a visit.
  const node=arrivals.find(n=>!state.visited.includes(n.key)&&n.supportId===player.supportId&&Math.hypot(n.x-player.x,n.z-player.z)<=4);
  if(!node)return null;
  state.visited.push(node.key);save();
  return {key:node.key,label:JOURNAL_STOPS.find(s=>s.key===node.key).label,count:available.filter(k=>state.visited.includes(k)).length,total:available.length};
 }
 return {snapshot,register,sample,active:()=>state.enabled&&arrivals.some(n=>!state.visited.includes(n.key)),
  setEnabled(v){if(state.enabled===!!v)return;state.enabled=!!v;save();},
  clear(){if(!state.visited.length)return;state.visited=[];save();}
 };
}
