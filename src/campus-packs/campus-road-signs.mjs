const board = (front, back, x, z, yaw, slide, width, bg) => ({ front, back, x: x + slide * Math.cos(yaw), z: z - slide * Math.sin(yaw), yaw, width, height: 0.37, y: 2.31, bg }), MELATI_BOARDS = [
 board("TAMAN MELATI LRT  \u2197", "GATE 3  \xB7  RED BRICKS", -238.9, -64.6, Math.PI * 0.25, -0.98, 2.1, "#3c5c59"),
 board("TAR UMT  \xB7  GATE 3", "TAMAN MELATI LRT", -293.4, -124.2, -Math.PI * 0.74, 0.73, 2.15, "#37524d")
], BOUNDARY_MARKERS = [
 [2, -98.02, 132.45], [4, 94, 60.5], [4, 100.8, 69.55], [5, 196.18, -139.15], [6, 72.9, 65.93], [7, 215.42, 64.15], [7, 224.4, 56.8]
], GATE_WAYFINDING = Object.freeze({ 2: "CITC", 4: "CECE", 5: "HOSTEL", 7: "EAST CAMPUS" });
export { BOUNDARY_MARKERS, GATE_WAYFINDING, MELATI_BOARDS };
