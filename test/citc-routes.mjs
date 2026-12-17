const worldUV = (u, v) => [+(-123.42 + v).toFixed(5), +(122.74 - u).toFixed(5)], ground = "citc-ground", east = "citc-east-gallery", north = "citc-north-gallery", south = "citc-south-gallery", west = "citc-west-gallery", stops = [
 { id: ground, x: -113.32, y: 0.1, z: 122.09, yaw: Math.PI / 2, pitch: 0.042, label: "CITC \xB7 Atrium" },
 { id: east, x: -109.74, y: 3.56, z: 122.09, yaw: Math.PI / 2, pitch: -0.19, label: "CITC \xB7 Training rooms" }
], entrance = [[-12.56, 30.82], [2.74, 30.82], [2.74, 23.62], [2.74, 15.42], [1.77, 15.42], [1.77, 10.1], [0.65, 10.1]], flight = [[1.77, 15.42], [-0.51, 15.42], [-10.02, 15.42], [-10.02, 13.16], [0.65, 13.16]], routes = [
 ["gate-2-to-atrium", "ground", ground, entrance], ["floor-aisle", ground, ground, [[0.65, 10.1], [0.65, -10.76]]],
 ["south-open-lab", ground, ground, [[0.65, 10.1], [-4.69, 10.1], [-4.69, 7.36], [-6.61, 7.36], [-6.61, -8.35], [-4.69, -8.35], [-4.69, -10.74], [0.65, -10.74]]],
 ["north-open-lab", ground, ground, [[0.65, 10.1], [5.94, 10.1], [5.94, 7.36], [7.89, 7.36], [7.89, -8.35], [5.94, -8.35], [5.94, -10.74], [0.65, -10.74]]],
 ["south-cluster", ground, ground, [[-6.61, 4.23], [-11.78, 4.23], [-11.78, -6.87], [-6.61, -6.87]]], ["north-cluster", ground, ground, [[7.89, -6.6], [12.7, -6.6], [12.7, -11.93], [7.89, -11.93]]],
 ["west-study-left", ground, ground, [[0.65, -10.76], [-2.4, -10.76], [-2.4, -15.02], [-4.1, -15.02], [-4.1, -17.92]]],
 ["west-study-right", ground, ground, [[0.65, -10.76], [3.205, -10.76], [3.205, -15.02], [5.26, -15.02], [5.26, -17.92]]], ["stair", ground, east, flight],
 ["gallery-loop", east, east, [[0.65, 13.16], [-4.72, 13.16], [-4.72, -17.78], [6.04, -17.78], [6.04, 13.16], [0.65, 13.16]]],
 ["front-lab", west, west, [[-4.72, -17.78], [0.65, -17.78], [0.65, -12.71]]], ["south-training", south, south, [[-4.72, 7.36], [-7.205, 7.36], [-7.205, -7.96], [-4.72, -7.96]]],
 ["north-training", north, north, [[6.04, 7.36], [8.935, 7.36], [8.935, -9.95]]]
], walks = routes.map(([name, start, end, points]) => ({ name, start, end, points: points.map((p) => worldUV(...p)) })), views = [
 ["entry", 2.74, 23.62, "ground", 1.57, 0.09], ["stair", 2.44, 15.43, ground, Math.PI, 0.259], ["foyer", 2.279, 16.845, ground, 1.69, 0.036], ["atrium", 0.65, 10.1, ground, 1.571, 0.07],
 ["cross", -0.16, 3.269, ground, 0.507, -0.015], ["openLab", -11.76, 10.88, ground, 1.209, -0.168], ["islands", -6.653, 4.452, ground, 2.42, -0.147],
 ["discussion", -1.68, -12.52, ground, 1.688, -0.053], ["pod", -4.11, -15.344, ground, 0.993, -0.15], ["upper", 0.65, 13.16, east, 1.571, -0.205], ["upperCorner", -4.714, 9.349, south, 1.039, -0.219],
 ["training", 0.65, -12.55, west, 1.571, -0.151], ["southTraining", -7.485, 10.88, south, 1.962, -0.191], ["down", -10.017, 15.42, "citc-south-landing", 0, -0.425],
 ["return", 0.65, -10.562, ground, -1.571, 0.032]
].map(([name, u, v, id, yaw, pitch]) => ({ name, id, x: worldUV(u, v)[0], z: worldUV(u, v)[1], yaw, pitch }));
export { entrance, flight, stops, views, walks, worldUV };
