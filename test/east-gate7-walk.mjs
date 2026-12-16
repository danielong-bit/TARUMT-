// Desktop regression: one continuous ground route from the East entrance.
// Coordinates are fitted game space. No claim of measured real-world access.
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {routes} from '../src/campus-packs/infill-routes.mjs';
import {eastLocation} from '../src/campus-packs/infill-east.mjs';
import {COURT_NODES} from '../src/campus-packs/infill-links.mjs';
import {mapRoad} from '../src/campus-packs/campus-road-plan.mjs';
import {GATE7_VIEW} from '../src/east-gate7-entry.mjs';
import {guideArrivals} from '../src/guide-travel.mjs';

export const gate7Arrival=guideArrivals({gate7:GATE7_VIEW}).find(n=>n.key==='gate-7');
const index=createRoadIndex({recurve:true}),loop=index.byId.get('east-campus'),front=index.byId.get('east-sa');
const departure=[gate7Arrival.x,gate7Arrival.z],atGate=loop.nearest(departure).t,atTurn=loop.nearest(front.p[0]).t;
const sa=v=>eastLocation('SA',0,v,mapRoad);
const junction=key=>mapRoad(...COURT_NODES[key]);
const visit=id=>routes.find(w=>w.id===id).points;
const gallery=visit('se-gallery'),cafe=visit('sc-main-aisle');
const fromSA=front.nearest(sa(13.79)).t;
const garden=junction('garden'),toSE=['east','model'].map(junction);
export const gate7Walk=[
 departure,...loop.p.filter((_,i)=>loop.s[i]<atGate&&loop.s[i]>atTurn).reverse(),
 ...front.p.filter((_,i)=>front.s[i]<=fromSA),sa(13.79),sa(9),sa(0),sa(-8.94),junction('sa'),garden,
 ...toSE,...gallery,...gallery.slice(0,-1).reverse(),...toSE.slice().reverse(),garden,junction('west'),...cafe
];
