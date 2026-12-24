function bindGraphicsRecovery(canvas, { pause, restored, initiallyLost = !1 }) {
 let lost = !1; return canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault(), !lost && (lost = !0, pause());
 }), canvas.addEventListener("webglcontextrestored", () => {
  lost && (lost = !1, restored());
 }), initiallyLost && (lost = !0, pause()), { lost: () => lost };
}
// Call during loss, before Three installs a new WebGL shadow manager.
// Otherwise its first render may dispose the old depth texture/framebuffer
// using the restored context, whose object identities are no longer valid.
function resetLostShadow(shadow){
 if(!shadow)return;
 if(shadow.map||shadow.mapPass)shadow.dispose();
 shadow.map=shadow.mapPass=null;shadow.needsUpdate=true;
}
export { bindGraphicsRecovery, resetLostShadow };
