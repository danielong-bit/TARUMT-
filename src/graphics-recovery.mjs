function bindGraphicsRecovery(canvas, { pause, restored, initiallyLost = !1 }) {
 let lost = !1; return canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault(), !lost && (lost = !0, pause());
 }), canvas.addEventListener("webglcontextrestored", () => {
  lost && (lost = !1, restored());
 }), initiallyLost && (lost = !0, pause()), { lost: () => lost };
}
// Call only on confirmed WebGL context loss. Three's restored shadow
// renderer must lazily allocate targets from the new context, rather than
// dispose a retained shadow target through old WebGLTextures listeners.
function discardLostShadowTargets(shadow) {
 if (!shadow) return;
 // The browser has invalidated the previous generation's GPU resources.
 // Drop the owning references, not the shadow/camera/matrix configuration.
 shadow.map = null;
 shadow.mapPass = null;
 shadow.needsUpdate = true;
}
export { bindGraphicsRecovery, discardLostShadowTargets };
