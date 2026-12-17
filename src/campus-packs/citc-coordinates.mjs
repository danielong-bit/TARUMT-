const CITC = Object.freeze({
 floor: 0.1, first: 3.56, centre: 0.65, inner: 4.25, glazing: 6.5, east: 12.26, west: -11.7, entry: 2.927,
 stair: Object.freeze({ start: -1.27, pitch: 0.305, break: 1.5, n: 10, v: 15.42, width: 2.36 })
});
function citcSteps() {
 const { floor, first, stair: s } = CITC, h = (first - floor) / (2 * s.n), steps = []; let edge = s.start;
 const add = (id, width, y) => { steps.push({ id: "citc-" + id, u: edge - width * 0.5, v: s.v, w: width, d: s.width, y }), edge -= width; }; for (let i = 0; i < 2 * s.n; i++)
  i === s.n && add("half-landing", s.break, floor + h * s.n), add("step-" + String(i + 1).padStart(2, "0"), s.pitch, floor + h * (i + 1));
 return steps;
}
const CITC_G = Object.freeze({ id: "citc-g", displayName: "CITC \xB7 Atrium & open labs" }), CITC_L1 = Object.freeze({ id: "citc-l1", displayName: "CITC \xB7 Level 1 \xB7 Training rooms" });
function citcFloorCaption(id) {
 return id === "citc-ground" ? CITC_G : ["citc-north-gallery", "citc-south-gallery", "citc-east-gallery", "citc-west-gallery", "citc-south-landing", "citc-east-landing", "citc-entry-mezzanine"].includes(id) ? CITC_L1 : null;
}
function citcSound(id, outdoors) { return citcFloorCaption(id) || /^citc-(?:step-\d{2}|half-landing)$/.test(id ?? "") ? { ...outdoors, surface: "tile", roof: 0.94 } : outdoors; }
export { CITC, citcFloorCaption, citcSound, citcSteps };
