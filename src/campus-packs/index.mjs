import {installRimba} from './rimba.mjs';
import {installBlockB} from './block-b.mjs';
import {installArrivalBlocks} from './campus-arrivals.mjs';
import {installCpusCourt} from './cpus.mjs';
import {installCampusInfill} from './campus-infill.mjs';
import {installCampusRoads} from './campus-roads.mjs';
import {buildGateBusStop} from '../gate-bus-stop.mjs';
import {buildArenaPublicStreet} from '../arena-public-street.mjs';
function installRoadsAndPublicStop(T,a,context){
 const result=installCampusRoads(T,a,context);
 if(result.routes.recurve){
  const bend=result.routes.byId.get('malinja-bend');
  buildGateBusStop(T,a,bend);
  buildArenaPublicStreet(T,a,bend);
 }
 return result;
}
// Reversible integration layer: every improvement has a named zone and explicit extent.
import {installClubPool} from './club-pool.mjs';
const packs=[installRimba,installBlockB,installArrivalBlocks,installCpusCourt,installClubPool,installCampusInfill,installRoadsAndPublicStop,];
export function applyCampusPacks(T,a,context){
 const zones=[],seen=new Set();
 for(const install of packs){
  const result=install(T,a,context);
  for(const zone of result?.zones??[]){
   if(!zone?.id||seen.has(zone.id))throw Error('Campus pack has duplicate zone '+zone?.id);
   seen.add(zone.id);zones.push(Object.freeze({...zone}));
  }
 }
 return Object.freeze(zones);
}
