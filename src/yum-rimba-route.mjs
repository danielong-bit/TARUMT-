import {cLeg} from './block-l/placement.mjs';
// Selected footpath centre points in game space. The fork is the existing
// west-side Block L high walk, not the main-entrance or Yum Yum Park routes.
const freeze=pts=>Object.freeze(pts.map(p=>Object.freeze([...p])));
export const YUM_RIMBA_VIEW=Object.freeze({p:Object.freeze([-56.54,8.11]),yaw:Math.PI/2,pitch:-.045,supportId:'yum-south'});
export const YUM_TO_C_PATH=freeze([YUM_RIMBA_VIEW.p,[-57.03,8.11],[-64.9,8.11],...cLeg.slice().reverse(),[-88.4,-.34],[-102.3,-.34]]);
