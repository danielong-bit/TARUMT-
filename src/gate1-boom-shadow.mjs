import {gateBoomAngle} from './gate1-boom.mjs';

// Read both endpoints from the unchanged hinge's reduced-motion contract.
const openAngle=gateBoomAngle(0,true,0,true);
const closedAngle=gateBoomAngle(0,false,0,true);

// Refresh the shadow at the actual terminal angle, not on every
// intermediate frame once it crosses an arbitrary near-open boundary.
export function gateBoomFinalShadow(angle, shadowAngle, isOpen){
 return angle === (isOpen ? openAngle : closedAngle) && angle !== shadowAngle;
}
