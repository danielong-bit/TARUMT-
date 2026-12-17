import { cLeg } from "./block-l/placement.mjs";
const freeze = (pts) => Object.freeze(pts.map((p) => Object.freeze([...p]))), YUM_RIMBA_VIEW = Object.freeze({ p: Object.freeze([-56.54, 8.11]), yaw: Math.PI / 2, pitch: -0.045, supportId: "yum-south" }), YUM_TO_C_PATH = freeze([YUM_RIMBA_VIEW.p, [-57.03, 8.11], [-64.9, 8.11], ...cLeg.slice().reverse(), [-88.4, -0.34], [-102.3, -0.34]]);
export { YUM_RIMBA_VIEW, YUM_TO_C_PATH };
