const duskAxis = Object.freeze({ gate: [-23, 71], bayu: [1, 10], near: 21, far: 44 }), duskSun = Object.freeze({ direction: [-78, 24, -17], color: "#ffca83", intensity: 2.45 }), daySun = Object.freeze({ direction: [-74, 54, 23], color: "#fff0d4", intensity: 2.6 });
function duskNearRoute(x, z) {
 const [ax, az] = duskAxis.gate, [bx, bz] = duskAxis.bayu, dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - u * dx, z - az - u * dz), m = Math.max(0, Math.min(1, (duskAxis.far - d) / (duskAxis.far - duskAxis.near)));
 return m * m * (3 - 2 * m);
}
export { daySun, duskAxis, duskNearRoute, duskSun };
