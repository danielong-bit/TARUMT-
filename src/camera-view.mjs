const rad = Math.PI / 180;
function campusCameraFov(width, height, { touch = !1 } = {}) {
 if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return 60; const base = touch || width < 600 ? 67 : 60; if (!touch || width >= height) return base;
 const aspect = width / height, needed = 2 * Math.atan(Math.tan(21.5 * rad) / aspect) / rad; return Math.min(86, Math.max(base, needed));
}
export { campusCameraFov };
