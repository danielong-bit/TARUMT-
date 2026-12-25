import {gateLocal as gate} from '../campus-packs/campus-road-plan.mjs';

// Gate-local u goes east along the apron, v points out to Jalan Malinja.
// Reserve a full bay depth before the drop-off lane and the pagar.
export const bayDepth=3.72,bayPitch=2.18,bayCount=9,bayStart=22.5;
export function bayPoint(index,depth=0){
 return gate(bayStart+index*bayPitch,7.65-depth);
}
export const driveWidth=4.2;
export const drive=[
 gate(0,9.75),gate(12,9.75),gate(23,9.75),gate(40.7,9.75),
 gate(43,10.05),gate(45,10.85),[27.4,38.35],[31,37.1],[35.1,36.9]
];
export const pagar=[
 gate(11.25,13.38),gate(34,12.95),gate(40,12.98),gate(43,13.35),
 gate(45,14.2),[27.7,41.44],[31,40.62],[35.25,40.36],[44,40.97],[54,41.95]
];
export const promenade=[
 gate(7.83,-8.25),gate(9.35,-6.3),gate(11.4,-4.38),gate(14,-2.47),
 gate(17.1,-.7),gate(20.3,.95),gate(23,2.05),gate(26,2.52),
 gate(30,2.72),gate(34,2.72),gate(38,2.73),gate(41,2.69),
 gate(44,2.64),gate(46.5,2.54),gate(49,2.46),gate(51.2,2.2),
 gate(53.2,1.75),gate(54.85,1.13),gate(56,.34),[29.8,23.78]
];

// Keep the original node counts, including the control points in saved
// correction drafts. The bends follow the roof without crossing Block M.
export function fitArenaAccess(roads){
 const road=id=>roads.find(r=>r[3]===id);
 const spine=road('gate1-to-library');
 spine[2]=6.36;
 spine[1].splice(20,16,[-36.97,-15.9],[-37.1,-16.8],[-37.2,-17.8],[-37.26,-18.7],
  [-37.22,-25.3],[-36.71,-30.1],[-35.84,-33.7],[-34.45,-37.06],[-32.7,-40.25],
  [-29.68,-44.24],[-25.62,-47.99],[-21,-51],[-16.22,-53.11],[-11,-54.38],[-6,-54.95],[1.02,-54.4]);
 const [north,east]=roads.filter(r=>r[3]==='arena-east');
 const junction=[24.74,-41.6];
 north[1]=[spine[1].at(-1),[5.6,-53.4],[9.7,-52.15],[13.9,-50.5],[17.7,-48.4],[20.9,-46.05],[23,-43.97],junction,[25.99,-39.37],[26.8,-37.6]];
 east[1][0]=north[1].at(-1);
 east[1].splice(1,3,[27.2,-36.6],[27.72,-35.1],[28.13,-33.37]);
 road('dtar-north')[1][0]=junction;
 const path=road('gate1-arena');
 path[1]=promenade.map(p=>p.slice());path[2]=1.86;
 const courts=road('east-gate-volley');
 courts[1]=[[32.45,-5.3],[31.6,-1],[31.37,4],[31.52,9],[31.66,14],
  [31.76,19.1],[31.54,21.85],promenade.at(-1).slice(),[29.58,29.5],drive[7].slice()];
 courts[2]=1.75;
 roads.push(['road',drive.map(p=>p.slice()),driveWidth,'arena-dropoff']);
}

// The lower stair reaches a side landing. Follow the bank around to
// the east forecourt rather than continuing straight to the colonnade.
export const librarySteps=[[-39.86,-51.4],[-39.86,-41.76],[-32.04,-41.76]];
export const libraryRamp=[librarySteps[0],[-36.9,-51.4],[-36.35,-51.63],
 [-36.1,-52.18],[-36.1,-54.95],[-35.82,-55.56],[-35.2,-55.85],
 [-32.3,-55.85],[-31.4,-56.1],[-30.73,-56.77],[-30.45,-57.72],[-30.45,-61.84426696859516]];
