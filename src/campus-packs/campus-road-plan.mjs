import { CPUS_B } from "../cpus-block-b.mjs";
import { cLeg, cCross, arenaLeg, mainCross } from "../block-l/placement.mjs";
const mapRoad = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], M = (points) => points.map((q) => mapRoad(...q)), TURN = 0.559, cs = Math.cos(TURN), sn = Math.sin(TURN), gateLocal = (u, v) => [-19.04 + u * cs + v * sn, 53.38 - u * sn + v * cs], streetPoint = (u, lateral = 0) => gateLocal(u, 25 - 0.045 * u + lateral), MELATI_BRIDGE = [[-213.18, -24.14], [-222.1, -42.5], [-229.7, -53.4], [-244.2, -68.8]], g0 = gateLocal(0, -7.3), gx = gateLocal(0, -13.2), R = (id, width, points, opts = {}) => ({ id, kind: "road", width, points, round: 7, shoulder: 1.42, lanes: 2, ...opts }), W = (id, width, points, opts = {}) => ({ id, kind: "walk", width, points, round: 1.1, shoulder: 0, lanes: 0, ...opts }), hw = M([[1025, 805], [990, 833]]), sw = [-92.6, 138.38], hor = mainCross, ROAD_GATES = [
 { id: "gate-1", number: 1, p: gateLocal(0, 0), bearing: TURN, span: 22, label: "Main Entrance", existing: !0 }, { id: "gate-2", number: 2, p: [-92.6, 134.24], bearing: 0, span: 7.8, label: "CITC" },
 { id: "gate-3", number: 3, p: MELATI_BRIDGE[0], bearing: Math.atan2(-8.92, -18.36), span: 5.5, label: "Red Bricks", existing: !0 },
 { id: "gate-4", number: 4, p: mapRoad(1004, 822), bearing: -0.91, span: 8.6, label: "Gate 4" }, { id: "gate-5", number: 5, p: mapRoad(1302, 224), bearing: Math.PI / 2, span: 4, label: "Hostel" },
 { id: "gate-6", number: 6, p: mapRoad(947, 799), bearing: 0.78, span: 7.2, label: "Gate 6" }, { id: "gate-7", number: 7, p: mapRoad(1374, 808), bearing: 0.72, span: 8.8, label: "East Campus" }
], STREET_CUT = 38, ROAD_NETWORK = [
 R("gate1-to-library", 9.45, [g0, gx, gateLocal(0, -23.5), [-36.48, 25.9], [-36.2, 19.4], hor, [-36.2, -10.7], [-38.15, -17.3], [-37.28, -25.25], [-33.53, -33.83], [-27.44, -42.89], [-21.12, -48.06], [-9.18, -52.81], [1.02, -54.4]], { lanes: 3, shoulder: 2.16, round: 6 }),
 // Branch before the DTAR steps. Rejoin the existing outer drive at the
 // north-east corner of the courts, then follow it south to Gate 6.
 R("dtar-north", 6, [[22.2, -41.6], [70.6, -41.6], [70.6, -12], [64.6, -5.3]], { shoulder: .24, round: 4.6 }),
 // Keep the surveyed curve and kerbs continuous across the pedestrian section.
 R("arena-east", 4.86, [[1.02, -54.4], [10.68, -50.07], [19.71, -44.64], [25.55, -37.43], [29.4, -25.06], [31.74, -13.21], [32.45, -5.3], [64.6, -5.3], [64.99, 7.9], [67.94, 23.7], [81.98, 46.98], [96.55, 52.26], hw[0]], { shoulder: 1.13, round: 5.6, lanes: 1, pedestrian: ([x,z]) => z > -38 && z < -8 && x < 35 }),
 // Bus lane passes WEST of stops 1–5, never diagonally through the courts.
 R("bus-loop", 6.72, [gx, [-32.62, 45.45], [-39.4, 43.07], [-46.6, 36.31], [-51.7, 34.94], [-57.9, 37.24], [-72.41, 47.9], [-83.6, 58.64], [-83.6, 112.9], [-84.54, 116.18], [-91.1, 122.8], [-93.3, 129.2], [-92.6, 132.5], sw], { shoulder: 1.54, round: 5.9 }),
 R("student-parking", 5.42, M([[548, 741], [529, 715], [516.44, 693], [516.44, 624], [516.44, 561], [510, 557], [465, 555], [445, 546], [439, 526], [439, 398], [417, 389], [414, 369], [389, 369], [389, 339], [400, 334], [498, 334], [605, 334]]), { shoulder: 1.24, round: 4.5, lanes: 1 }),
 R("staff-parking", 4.82, M([[535, 334], [536, 358], [606, 359]]), { round: 3.1, shoulder: 0.6, lanes: 1 }), R("p-q-drive", 5.24, M([[399.5, 334], [399.5, 267]]), { shoulder: 1.06, lanes: 1 }),
 R("pa-drive", 5.06, M([[389, 368], [388, 383], [322, 384], [320, 306]]), { shoulder: 0.77, lanes: 1, round: 3.13 }),
 R("dk-low", 4.28, M([[352, 384], [352, 413], [285, 415]]), { shoulder: 1.06, lanes: 1, round: 3.1 }),
 R("tun-tan-citc", 5.2, [[-83.6, 59.23], ...M([[395, 800], [385, 811], [373, 854], [356, 901], [367, 922.65], [433, 922.65], [452.7, 958]]), [-92.6, 124.4]], { round: 5.08, shoulder: 1.18, lanes: 1 }),
 R("tun-tan-drive", 4.68, M([[385, 811], [360, 829], [336, 842], [316, 887], [320, 910], [335, 912], [356, 901]]), { round: 7.6, shoulder: 0.93, lanes: 1 }),
 R("a-dropoff", 4.04, M([[394, 800], [317, 803], [297, 799], [297, 781], [311, 781], [396, 781], [409, 785], [409, 800]]), { round: 3, shoulder: 0.8, lanes: 1 }),
 // The Gate 3 drive serves only K/G and the lot. It was previously extruded
 // across the campus over the pedestrian line of the DK buildings.
 R("gate3-spur", 5.45, [[-221.63, -20.03], MELATI_BRIDGE[0], ...M([[172, 534], [176, 512], [176, 490], [127, 445]])], { round: 3.4, shoulder: 1.1, lanes: 1 }),
 R("melati-return", 6.6, [[-251.79, -63.23], [-236.99, -47.48], [-230.15, -37.7], [-221.63, -20.03], ...M([[151, 707], [212, 881], [244, 1012], [263, 1046]])], { round: 7.6, shoulder: 0 }),
 R("library-to-east", 6.36, M([[728, 465], [728, 320], [754, 303], [757, 253], [858, 250], [886, 234], [991, 227], [1065, 214], [1156, 214], [1215, 225], [1282, 244], [1291, 253], [1298, 384], [1330, 384], [1336, 430], [1361, 452], [1341, 521], [1310, 647], [1253, 720], [1200, 777], [1156, 801], [1100, 805], [1025, 805], [990, 833]]), { round: 6.08, shoulder: 1.38 }),
 R("fern-house", 4.92, M([[991, 227], [1064, 278], [1112, 278]]), { shoulder: 1.05, lanes: 1 }), R("block-y", 4.6, M([[1064, 278], [1025, 318]]), { shoulder: 0.8, lanes: 1 }),
 R("hostel-south", 5.2, M([[1361, 452], [1380, 391], [1384, 371]]), { shoulder: 1.16, lanes: 1 }),
 R("gate1-to-gate2", 11.1, [streetPoint(-91), streetPoint(-94), [-88.41, 133.68], sw, [-98.8, 143.1]], { shoulder: 1.5, round: 6 }),
 // The game can opt into the recut Malinja bend after local x=38; older
 // streets retain their straight leg so they never display duplicate roads.
 R("malinja-bend", 13, [streetPoint(STREET_CUT - 0.36), streetPoint(42), [32.18, 49.14], [39.33, 48.44], [48.4, 48.66], [58.24, 50.5], [68.72, 53.97], [78.76, 59.29], [86.34, 64.6], hw[1], ...M([[1027, 882], [1068, 924], [1110, 956], [1180, 995], [1195, 991], [1246, 943], [1393, 820], [1496, 746], [1558, 711], [1657, 702], [1774, 703]])], { round: 10, shoulder: 1.6, extension: !0 }),
 // Photo confirms a separate campus service drive behind the bus-stop footway.
 // Refit only its Arena-front reach; retain the eastern turnaround and keep
 // the public carriageway and painted BAS bay where they already were.
 R("gate6-dropoff", 4.6, [
  ...M([[930, 790], [947, 799], [969, 806], [985, 795], [961, 773]]), mapRoad(927, 757), [56.88, 35.24], [42.34, 33.91], [30.1, 35.69]
 ], { round: 5.74, shoulder: 0.8, lanes: 1 }),
 R("east-campus", 6.3, M([[1361, 452], [1412, 465], [1450, 495], [1507, 454], [1600, 450], [1731, 431], [1776, 454], [1800, 494], [1808, 534], [1792, 592], [1763, 631], [1699, 666], [1641, 666], [1543, 647], [1466, 635], [1444, 677], [1364, 754], [1360, 779], [1374, 808], [1393, 820]]), { round: 8, shoulder: 1.52 }),
 R("sri-rampai-edge", 6.46, M([[1731, 431], [1810, 326], [1825, 302]]), { shoulder: 1.45 }),
 R("sb-front", 5.26, M([[1450, 495], [1468, 514], [1475, 549], [1474, 592], [1466, 635]]), { round: 6.5, lanes: 1, shoulder: 1.25 }),
 // Dotted walk links. Keep the old z≈−22.5m passage clear while separating
 // footways from the single proper car crossing near Block D.
 W("red-bricks-avenue", 3.68, [MELATI_BRIDGE[0], ...M([[171, 538], [196, 539], [230, 559], [334, 559], [351, 557], [426, 561], [446, 561], [463, 566], [517, 565], [537, 557], [555, 555], [566, 553], [616, 555]])], { round: 1.18 }),
 W("red-bricks-front", 3.05, [[-186.3, -29.46], [-184.62, -25.04], [-184.62, -19]]), W("red-bricks-east", 3.1, [[-177.12, -6.46], ...M([[213, 606], [213, 566], [230, 559]])]),
 // The July campus plan's dotted DK–H footway continues past G's east
 // door. Tuck the ends into both existing junctions, not into the garden.
 W("red-bricks-spine", 2.52, M([[213, 600], [213, 637], [210, 656]]), { round: 2.1 }),
 // Meet the end of dk-to-c on the same tangent. Continuing to B here
 // also drew the northern CPUS pavement and its slab joints twice.
 W("red-bricks-to-h", 3.12, [[-184.62, 6.04], ...M([[210, 656], [208, 697], [270, 698], [272, 698]])]), W("cpus-to-b", 2.04, CPUS_B, { round: 2.18 }),
 W("dk1-8", 3.07, M([[230, 559], [230, 463], [335, 463], [335, 559]])), W("dk-to-d", 3.04, M([[230, 513], [335, 513], [355, 513]])),
 W("d-east", 3.07, [[-101.18, -39.8], ...M([[438, 508], [450, 508], [450, 481], [510, 481], [516, 462], [516, 376]])]), W("d-west", 3.12, [[-127.98, -39.8], ...M([[335, 508], [321, 513]])]),
 W("dk-to-c", 3.14, M([[335, 559], [365, 565], [365, 630], [365, 698], [272, 698]])), W("c-west", 3.2, [...M([[365, 626], [406, 624]]), [-102.3, -0.34]]), W("c-to-yum", 2.14, cLeg, { round: 0.6 }),
 W("yum-to-arena", 3.22, arenaLeg), W("yum-south", 2.58, [[-44.85, 19.73], [-44.66, 25.8], [-42.38, 29.66], [-40.1, 33.29], [-38.66, 42.2]]),
 W("yum-west", 1.97, [[-55.77, 25.23], [-59.04, 25.23], [-60.79, 26.53], [-61.17, 30.32], [-62.44, 34.28], [-65.04, 38.7]]),
 W("yum-lane", 2.4, [[-43.65, 19.24], [-43.51, 7.51], [-43.32, -11.53], [-45.65, -11.53], [-45.12, -22.45], [-45.05, -23.36]]),
 W("rimba", 2.95, M([[366, 660], [389, 660], [397, 677], [410, 682], [420, 683], [496, 682], [511, 669], [527, 669]])), W("rimba-north", 2.95, M([[416, 631], [417, 695], [418, 733.7]])),
 // The through path stays on the lower forecourt. Only the west branch
 // climbs the entrance stairs. Bend around the north planter before DK Z.
 W("library-entry", 3.15, [[-37.22, -72.08], [-30.45, -72.08], [-17.25, -72.08], [1.02, -72.08]]),
 W("library-south", 2.64, [[-71.06, -57.86], [-53.72, -57.86], [-42, -57.8], [-32.5, -59.43], [-30.45, -61.05], [-30.45, -72.08]]),
 W("library-centre", 2.04, [[-30.45, -72.08], [-30.45, -81.645], [-35.7, -81.645], [-35.7, -94.18], [1.02, -94.18]]), W("dkwxyz", 2.84, M([[672, 387], [672, 270]])),
 W("dkwxyz-south", 2.62, [[-30.9, -81.26], ...M([[672, 386], [702, 390], [728, 391]])]),
 W("qr-north", 3.4, M([[400, 285], [673, 285], [736, 285], [736, 237], [859, 237], [886, 216], [1065, 201], [1159, 201], [1244, 221], [1302, 224], [1318, 224]]), { round: 1.38 }),
 W("club-to-spine", 2.85, M([[728, 415], [810, 415], [810, 433], [944, 433], [944, 430.5]])), W("sports-walk", 2.46, M([[753, 285], [865, 285], [884, 308], [884, 370], [884, 393]])),
 W("dtar-west", 2.48, [[18.7, -24.82], [23.6, -23.67], [27.43, -23.67], [31.2, -24.82], [32.01, -24.82]]), W("east-gate-volley", 2.48, [[32.4, -5.27], [31.64, 5.18], [31.64, 29.06], [32, 41.18]]),
 W("gate1-arena", 2.8, [gateLocal(7.83, -8.25), [-11.7, 43.7], [-8.1, 43.42], [-0.08, 43.25], [-0.1, 38.2]]), W("bus-stops", 2.35, [[-78.2, 52.55], [-78.2, 98.5], [-83.6, 103]]),
 W("hostel-to-court", 2.47, M([[1302, 224], [1304, 265], [1382, 268], [1383, 373]])), W("east-cafe", 2.74, M([[1450, 495], [1485, 503], [1500, 503], [1548, 503], [1643, 500]])),
 // Official sheet dotted path #26: north junction to student parking, west of M.
 W("block-m-west-footway", 2.04, [[-71.39,-54.4],[-70.44,-51.1],...Array.from({length:26},(_,i)=>[-70.44,-50.1+i]),[-70.44,-24.4]]),
 W("east-sa", 2.77, M([[1468, 635], [1548, 636], [1573, 645], [1614, 644], [1614, 629]]))
], ROAD_CROSSINGS = [
 { id: "bayu-covered", road: "gate1-to-library", at: hor, width: 4.24, verified: "aerial" },
 { id: "dk-west", road: "student-parking", at: mapRoad(439, 508), width: 3.06, verified: "diagram-intersection" },
 { id: "west-footway", road: "student-parking", at: mapRoad(516.44, 563), width: 3.1, verified: "game-connection" },
 { id: "cafeteria-west", road: "student-parking", at: cCross, width: 2.95, verified: "registered-footway" },
 { id: "library-link", road: "library-to-east", at: [1.02, -72.08], width: 3, verified: "game-connection" },
 { id: "kkb-canopy", road: "a-dropoff", at: [-127.25, 53.04], width: 2.3, verified: "game-connection" },
 { id: "citc-porch", road: "tun-tan-citc", at: [-92.6, 120], width: 2.15, verified: "photographic-analogy" },
 { id: "bus-stop", road: "bus-loop", at: [-83.6, 99.12], width: 2.88, verified: "game-connection" }
];
export { MELATI_BRIDGE, ROAD_CROSSINGS, ROAD_GATES, ROAD_NETWORK, STREET_CUT, gateLocal, mapRoad, streetPoint };
