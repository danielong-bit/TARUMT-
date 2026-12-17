import { COURT_NODES } from "./infill-links.mjs";
import { eastLocation } from "./infill-east.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], p = (code, arr) => arr.map((pair) => eastLocation(code, ...pair, map)), u = (x, z, angle, arr) => arr.map(([dx, dz]) => {
 const [a, b] = map(x, z); return [a + dx * Math.cos(angle) + dz * Math.sin(angle), b - dx * Math.sin(angle) + dz * Math.cos(angle)];
}), routes = [
 {
  id: "sc-main-aisle", zoneID: "east-sc", type: "interior", points: p("SC", [[0, 8], [0, 4.4], [0, 0.744], [0, -2.42]]), negative: p("SC", [[3.17, 2.37], [-3.17, -0.87], [2.2, -3.22], [4.4, 4.41]])
 },
 {
  id: "sc-table-crossing", zoneID: "east-sc", type: "interior", points: p("SC", [[-18.75, 0.746], [-14, 0.746], [0, 0.746], [15.5, 0.746], [18.64, 0.746]]),
  negative: p("SC", [[9.44, 2.37], [15.35, -0.87], [-12.52, 2.37]])
 },
 {
  id: "se-gallery", zoneID: "east-se", type: "interior", points: p("SE", [[0, 9], [0, 5.3], [0, 0], [-2.23, 0], [-6, 0], [-10, 0], [-14.4, 0]]),
  negative: p("SE", [[-2.265, 3.2], [-5.43, -1.742], [-9.34, 3.76], [-16.279, 0], [-15.512, 0], [6.8, 6.43]])
 },
 {
  id: "se-making", zoneID: "east-se006", type: "interior", points: p("SE", [[0, 9], [0, 5.3], [0, 0], [2.265, 0], [7.1, 0], [8.5, 0], [8.5, -3.02], [10.65, -3.02], [12.42, -3.02], [12.42, -0.22]]),
  negative: p("SE", [[2.265, -2.866], [9.79, 0.85], [14.27, 2.16], [6.42, 4.282], [12.47, 4.349]])
 },
 {
  id: "court-sc-se", zoneID: "east-se", type: "exterior",
  points: [ ...p("SC", [[0, 1], [0, 5.6]]), ...["sc", "west", "garden", "east", "model", "se"].map((k) => map(...COURT_NODES[k])), ...p("SE", [[0, 4], [0, 0]]) ], negative: p("SC", [[3.17, 2.37]])
 },
 {
  id: "court-sa-sb", zoneID: "east-sa", type: "exterior", points: [ ...p("SA", [[0, 13], [0, 0], [0, -8.94]]), ...["sa", "garden", "west", "sb"].map((k) => map(...COURT_NODES[k])) ],
  negative: p("SA", [[-8.05, 7.996], [4.855, 9.13]])
 }, { id: "court-sc-sg", zoneID: "east-sg", type: "exterior", points: ["sc", "west", "garden", "east", "sg"].map((k) => map(...COURT_NODES[k])), negative: [map(1711, 605)] },
 { id: "se-breezeway", zoneID: "east-se", type: "passage", points: p("SE", [[0, 9], [0, 0], [0, -5.86]]), negative: p("SE", [[2.265, 3.2], [-2.265, -3.2], [9.79, 0.85]]) },
 { id: "sa-breezeway", zoneID: "east-sa", type: "passage", points: p("SA", [[0, 9], [0, 3], [0, 0], [0, -3], [0, -9]]), negative: p("SA", [[4.77, -1.19], [-5.44, 1.63]]) },
 { id: "hostel-shelter", zoneID: "surround-residences", type: "exterior", points: u(1476.8, 245.1, 0, [[3.5, 9.6], [3.5, 0], [3.5, -7.2]]), negative: [map(1342.5, 295.05), map(1420.5, 352.05)] },
 { id: "fern-walk", zoneID: "surround-fern", type: "passage", points: u(1054.16, 317.1, 0.771, [[-7.99, 0], [0, 0], [8.62, 0]]), negative: u(1054.16, 317.1, 0.771, [[1, 1.74], [-4, -1.74]]) },
 { id: "q-r-walk", zoneID: "surround-q", type: "exterior", points: [[399.5, 285], [465, 285], [569, 285], [674, 285], [710, 285]].map((x) => map(...x)), negative: [map(463, 262.7), map(570.5, 306.6)] },
 { id: "dk-wxyz-walk", zoneID: "surround-dk-w", type: "exterior", points: [[672, 388], [672, 348], [672, 285], [672, 270]].map((x) => map(...x)), negative: [map(645, 322.9), map(700, 369.05)] }
];
export { routes };
