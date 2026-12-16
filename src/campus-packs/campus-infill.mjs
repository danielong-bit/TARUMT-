import {campusProfile} from '../campus-height.mjs';
import {infillKit} from './infill-kit.mjs';
import {addEast} from './infill-east.mjs';
import {addSurround} from './infill-surround.mjs';
import {addCampusRidges} from './campus-ridges.mjs';
/**
 * Keep each field case in one world-facing installer to ensure all replacement
 * blockers and guide zones are built from the same map frame.
 */
export function installCampusInfill(T,a,context){
 const {map}=context;
 const kit=infillKit(T,a.highRelief?{...a,gradePlaque:campusProfile}:a,map),zones=[];
 if(!context.dem)addCampusRidges(T,a,context);
 addSurround(kit,a,map,zones,T);
 addEast(kit,a,map,zones,T);
 const stats=kit.finish();
 return {zones,stats};
}

