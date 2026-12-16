// The road index also drives paving, kerbs and trees. Leave it untouched:
// only the G-map ink should bend around the two newer level changes.
import {YUM_YUM_ROUTES} from './yum-yum.mjs';

export function guidePath(line,highRelief){
 const {id,p}=line;
 if(!highRelief)return p;
 if(id==='yum-lane')return YUM_YUM_ROUTES['east-gallery'].slice(1);
 // Stay on the low through-lane. The separate YUM_RIMBA_SIDE_PATH still
 // takes the player across the raised landing and down into the Rimba.
 if(id==='rimba-north')return [p[0],[-103.35,3.52],[-103.35,11.90],[-104.72,19.50],p.at(-1)];
 return p;
}
