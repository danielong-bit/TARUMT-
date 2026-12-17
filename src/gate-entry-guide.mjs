import {gateAngle,gateCenter,gatePoint} from './gate-alignment.mjs';

// Recorded on the existing game approach, not a new door or real-world
// access instruction. Keep the main gate and all old map poses unchanged.
export const gateInsideSpawn=gatePoint(gateCenter[0]-4.46,gateCenter[1]-7.38);
export const gateInsideYaw=gateAngle;

export function isAtGateApproach(x,z){
 const [u,v]=gatePoint(x,z,-gateAngle);
 return Math.abs(u-gateCenter[0])<11.8&&v-gateCenter[1]>1.7&&v-gateCenter[1]<26.75;
}
