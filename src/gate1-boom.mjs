import { gateAngle, gateCenter } from "./gate-alignment.mjs";
import { finite, clamp } from "./math-util.mjs";
export const LEFT_PIVOT="Gate 1 / Yum Yum-side boom hinge";
const BOOM_PIVOT = "Gate 1 / Arena-side boom hinge", BOOM_ANCHOR = Object.freeze({ u: 3.02, v: -2.83, y: 1.03, span: 3.9 }), OPEN = 1.33, cos = Math.cos(gateAngle), sin = Math.sin(gateAngle);
function wantsGateBoomOpen(x, z, previouslyOpen = !1, side = 1) {
 if (!finite(x) || !finite(z)) return !1; const dx = x - gateCenter[0], dz = z - gateCenter[1], u = side * (dx * cos - dz * sin), v = dx * sin + dz * cos, offset = previouslyOpen ? 0.85 : 0;
 return u > BOOM_ANCHOR.u - 0.33 - offset && u < BOOM_ANCHOR.u + BOOM_ANCHOR.span + 0.95 + offset && Math.abs(v - BOOM_ANCHOR.v) < 5.25 + offset;
}
function gateBoomAngle(angle, isOpen, seconds, reducedMotion = !1) {
 const target = isOpen ? OPEN : 0; if (reducedMotion) return target;
 const cur = finite(angle) ? clamp(angle, 0, OPEN) : 0, step = clamp(finite(seconds) ? seconds : 0, 0, 0.1) * (isOpen ? 2.45 : 1.33);
 return clamp(cur + Math.sign(target - cur) * Math.min(Math.abs(target - cur), step), 0, OPEN);
}
function buildGateBoom(T, side = 1) {
 const group = new T.Group(), hinge = new T.Group(), unit = new T.BoxGeometry(1, 1, 1); group.name = "Gate 1 / Arena-side automatic boom";
 const steel = new T.MeshStandardMaterial({ color: "#4b5356", roughness: 0.67, metalness: 0.28 }), finish = new T.MeshStandardMaterial({ color: "#f2ece2", roughness: 0.53 }), stripe = new T.MeshStandardMaterial({ color: "#b3463d", roughness: 0.59 }), add = (parent, m, s, x, y, z) => {
  const q = new T.Mesh(unit, m); return q.scale.set(...s), q.position.set(x, y, z), q.castShadow = q.receiveShadow = !0, parent.add(q), q;
 }; group.position.set(side * BOOM_ANCHOR.u, 0, BOOM_ANCHOR.v); if(side<0){group.rotation.y=Math.PI;group.name="Gate 1 / Yum Yum-side automatic boom";}
 const foot = add(group, steel, [0.37, 0.075, 0.36], 0, 0.124, 0);
 foot.name = "Gate 1 / boom base plate", add(group, steel, [0.27, 0.91, 0.28], 0, 0.59, 0), add(group, finish, [0.19, 0.24, 0.29], 0, 0.94, 0), hinge.name = side<0 ? LEFT_PIVOT : BOOM_PIVOT, hinge.position.set(0.08, BOOM_ANCHOR.y, 0.01), add(hinge, finish, [BOOM_ANCHOR.span, 0.086, 0.11], BOOM_ANCHOR.span / 2, 0, 0);
 for (const x of [0.3, 1.17, 2.04, 2.91, 3.73]) add(hinge, stripe, [0.32, 0.09, 0.114], x, 0, 0); return add(hinge, steel, [0.14, 0.12, 0.132], 0.04, 0, 0), group.add(hinge), group;
}
export { BOOM_ANCHOR, BOOM_PIVOT, buildGateBoom, gateBoomAngle, wantsGateBoomOpen };

// QA keeps the original right-hand readout while exposing the second arm.
export function gateBoomSnapshot(arms) {
 const gateArms=arms.map(({side,open,hinge})=>({side,open,angle:hinge.rotation.z}));
 const right=gateArms.find(a=>a.side===1);
 return {gateBoomAngle:right?.angle??null,gateBoomOpen:right?.open??false,gateArms};
}
