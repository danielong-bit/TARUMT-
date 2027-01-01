import {gateEntranceSpawn} from '../gate-alignment.mjs';

// Editorial data only. Never publish a submitted handle automatically.
// Keys match map labels. Optional fields: contributors, status, footprint.
export const landmarkData={
 'Block Q':{status:'unmapped'}
};
const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const general={locationId:'general',locationName:'General / New Spot'};
export const allPlaces=places=>places.flatMap(p=>[p,...(p.details??[])]);
let catalog=[];
export function decorateLandmarks(places){
 catalog=allPlaces(places);
 for(const p of catalog){
  Object.assign(p,landmarkData[p.label]);
  p.locationId??=p.arrival||slug(p.label);
  p.locationName??=p.title||p.label;
 }
}
export function findSpot(record,view){
 const label=record?.label??record;
 const match=catalog.find(p=>p.label===label||p.title===label||record?.key===p.locationId);
 if(match)return match;
 if(label)return {...landmarkData[label],locationId:slug(label),locationName:label,kind:record?.kind};
 if(!view)return general;
 if(Math.hypot(view.x-gateEntranceSpawn[0],view.z-gateEntranceSpawn[1])<12)
  return catalog.find(p=>p.arrival==='gate-1')??general;
 let best=15,spot=general;
 for(const p of catalog){
  const distance=Math.hypot(view.x-p.x,view.z-p.z);
  if(distance<best){best=distance;spot=p;}
 }
 return spot;
}
export function builderCredits(places){
 const wall=new Map();
 for(const p of allPlaces(places)){
  for(const handle of p.contributors??[]){
   if(!wall.has(handle))wall.set(handle,new Set());
   wall.get(handle).add(p.locationName||p.title||p.label);
  }
 }
 return wall;
}
