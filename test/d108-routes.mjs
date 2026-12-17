const dWorld = (x, z) => [+(x - 114.58).toFixed(6), +(z - 39.78).toFixed(6)], D = "d108-gallery", axis = [[-15.64, 0], [0, 0], [13.72, 0]], cross = [[0, -13.8], [0, 0], [0, 14.37]], links = [
 ["d-through", "ground", "ground", axis], ["d-transverse", "ground", "ground", cross], ["stair", "ground", D, [[14.64, 1.44], [6.78, 1.44], [6.78, 4.19]]],
 ["d108-gallery", D, D, [[11.67, 4.19], [-11.67, 4.19]]]
]; for (const s of [-1, 1]) {
 const id = s > 0 ? "black" : "white";
 links.push(["d108-" + id, D, D, [[s * 4.1, 4.19], [s * 4.1, 11.095], [s * 11.905, 11.095]]]), links.push(["d108-" + id + "-screens", D, D, [[s * 4.1, 8.087], [s * 11.898, 8.087]]]), links.push(["d108-" + id + "-models", D, D, [[s * 4.1, 6.556], [s * 1.756, 6.556], [s * 1.756, 6.796]]]);
}
const walks = links.map(([name, start, end, p]) => ({ name, start, end, points: p.map((t) => dWorld(...t)) })), stops = [{ id: D, label: "D108 \xB7 BIM Centre", yaw: -Math.PI / 2, pitch: -0.055, x: -117.306, z: -35.59 }], views = [
 ["d108-court", 14.93, -1.607, "ground", 1.931, 0.317], ["d108-stair", 14.52, 1.44, "ground", Math.PI / 2, 0.37], ["d108-landing", 6.784, 1.45, "d108-landing", Math.PI, 0.012],
 ["d108-arrival", -2.726, 4.19, D, -Math.PI / 2, -0.055], ["d108-gallery", -1.826, 3.619, D, -1.986, 0.032], ["d108-black", 4.167, 10.89, D, -1.014, -0.116],
 ["d108-case", 6.562, 8.218, D, 0.262, -0.408], ["d108-white", -4.164, 10.86, D, 1.021, -0.142], ["d108-model", 3.628, 8.47, D, 1.586, -0.232],
 ["d108-return", 6.829, 1.412, "d108-landing", -Math.PI / 2, -0.48]
].map(([name, u, v, id, yaw, pitch]) => ({ name, x: dWorld(u, v)[0], z: dWorld(u, v)[1], id, yaw, pitch }));
export { dWorld, stops, views, walks };
