function bindGraphicsRecovery(canvas, { pause, restored, initiallyLost = !1 }) {
 let lost = !1; return canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault(), !lost && (lost = !0, pause());
 }), canvas.addEventListener("webglcontextrestored", () => {
  lost && (lost = !1, restored());
 }), initiallyLost && (lost = !0, pause()), { lost: () => lost };
}
export { bindGraphicsRecovery };
