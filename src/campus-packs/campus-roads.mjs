import { createCampusArrivals } from "./campus-road-arrivals.mjs";
import { createRoadIndex } from "./campus-road-math.mjs";
import { roadWriter } from "./campus-road-geometry.mjs";
import { createSurfaces } from "./campus-road-surfaces.mjs";
import { createRoadFixtures } from "./campus-road-fixtures.mjs";
import { ROAD_NETWORK, ROAD_CROSSINGS, ROAD_GATES, gateLocal, mapRoad } from "./campus-road-plan.mjs";
import { createRoadIndex as createRoadIndex2 } from "./campus-road-math.mjs";
const ROAD_ZONES = [
 { id: "roads-bayu", displayName: "Yum Yum \xB7 covered crossing", status: "photo-exterior", bounds: [-40.76, 2.2, -27.38, 11.5] },
 { id: "roads-malinja", displayName: "Jalan Malinja \xB7 Gate 1", status: "photo-exterior", bounds: [-32, 40, 34, 85] },
 { id: "roads-melati", displayName: "Gate 3 \xB7 covered approach", status: "map-only", bounds: [-252, -70, -209, -20] },
 { id: "roads-south-bays", displayName: "Bus Stops 1\u20135 \xB7 CITC approach", status: "photo-exterior", bounds: [-103, 60, -76, 131] },
 { id: "roads-campus", displayName: "Campus access \xB7 approximate alignment", status: "map-only", bounds: [-253, -144, 381, 144] }
];
function installCampusRoads(T, a, context = {}) {
 const recurve = context.recurveMalinja ?? a.scene.userData.campusMalinjaRecurve === !0, routes = createRoadIndex({ recurve }), w = roadWriter(T, a, { cell: context.cellSize ?? 66 });
 createSurfaces(w, routes), createRoadFixtures(w, a, routes), createCampusArrivals(w, a, routes, { shelter: context.arcade ?? a.scene.userData.campusBusArcade === !0, shuttles: recurve });
 const stats = w.finish(); return { zones: ROAD_ZONES, stats, routes };
}
export { ROAD_CROSSINGS, ROAD_GATES, ROAD_NETWORK, ROAD_ZONES, createRoadIndex2 as createRoadIndex, gateLocal, installCampusRoads, mapRoad };
