import {activities} from './day-activities.mjs';
import {letter} from './time-letter.mjs';

export const dayKey='tarumt.campus-day.v1';
const pick=(index,choices)=>Number.isInteger(index)&&index>=0&&index<choices.length?index:null;
const meal=activities.find(a=>a.id==='lunch');
export function campusDay(storage){
 if(storage===undefined)try{storage=globalThis.localStorage;}catch{}
 let raw,sessionOnly=!storage;
 try{raw=JSON.parse(storage?.getItem(dayKey)??'null');}catch{}
 const state={class:raw?.class===true,lunch:pick(raw?.lunch,meal.choices),bus:raw?.bus===true,
  message:pick(raw?.message,letter.choices),read:raw?.read===true};
 if(state.message===null)state.read=false;
 function save(){
  try{storage?.setItem(dayKey,JSON.stringify(state));}catch{sessionOnly=true;}
 }
 function snapshot(){
  const count=Number(state.class)+Number(state.lunch!==null)+Number(state.bus)+Number(state.read);
  return {...state,count,sessionOnly};
 }
 function choose(id,index,p,era){
  if(era!==0)return null;
  if(id==='letter'){
   if(state.message!==null||!letter.near(p)||pick(index,letter.choices)===null)return null;
   state.message=index;save();
   return {complete:true,text:'Sealed in 2026. Switch to 2126 at The Rimba to find the reply.'};
  }
  const task=activities.find(a=>a.id===id);
  if(!task||!task.near(p)||pick(index,task.choices)===null||state[id]!==false&&state[id]!==null)return null;
  const result=task.result(index);
  if(result.complete){state[id]=id==='class'?true:index;save();}
  return result;
 }
 function read(p,era){
  if(era!==1||state.message===null||!letter.near(p))return null;
  if(!state.read){state.read=true;save();}
  return letter.read(state.message);
 }
 function ride(start,p,boarding){
  if(state.bus||boarding||!start||p.supportId!=='campus-bus-passenger'||!(Math.hypot(p.x-start.x,p.z-start.z)>=12))return false;
  state.bus=true;save();return true;
 }
 function reset(){
  Object.assign(state,{class:false,lunch:null,bus:false,message:null,read:false});save();
 }
 return {snapshot,choose,read,ride,reset};
}
