import { gateAngle, gateCenter, gatePoint } from "./gate-alignment.mjs";
const gateInsideSpawn = gatePoint(gateCenter[0] - 4.46, gateCenter[1] - 7.38), gateInsideYaw = gateAngle;
function isAtGateApproach(x, z) { const [u, v] = gatePoint(x, z, -gateAngle); return Math.abs(u - gateCenter[0]) < 11.8 && v - gateCenter[1] > 1.7 && v - gateCenter[1] < 26.75; }
export { gateInsideSpawn, gateInsideYaw, isAtGateApproach };
