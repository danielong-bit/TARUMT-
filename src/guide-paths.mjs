import {gateLocal,streetPoint,STREET_CUT} from './campus-packs/campus-road-plan.mjs';
import { YUM_YUM_ROUTES } from "./yum-yum.mjs";
function guidePath(line, highRelief) {
 const { id, p } = line;
 return highRelief ? id === "yum-lane" ? YUM_YUM_ROUTES["east-gallery"].slice(1) : id === "rimba-north" ? [p[0], [-103.35, 3.52], [-103.35, 11.9], [-104.72, 19.5], p.at(-1)] : p : p;
}
export { guidePath };

// Match campus-road-surfaces: the DTAR passage keeps the same alignment and
// kerbs, but only the outer loop carries cars. Join adjacent spans of one kind.
export function guideStrokes(line, highRelief) {
 const points = guidePath(line, highRelief);
 const {kind, width, id, pedestrian} = line;
 if (!pedestrian) return [[kind, points, width, id]];
 const strokes = [];
 for (let i = 1; i < points.length; i++) {
  const a = points[i-1], b = points[i];
  const mode = pedestrian([(a[0]+b[0])/2, (a[1]+b[1])/2]) ? 'walk' : kind;
  if (strokes.at(-1)?.[0] === mode) strokes.at(-1)[1].push(b);
  else strokes.push([mode, [a,b], width, id]);
 }
 return strokes;
}

export function yumEntryStrokes() {
 return ['roadside-stairs','roadside-ramp','coffee-store-to-yum'].map(key=>
  ['walk',YUM_YUM_ROUTES[key],1.35,key]);
}

// street.mjs builds these two surfaces directly, outside ROAD_NETWORK.
export function gateFrontageStrokes(){
 return [
  ['road',[streetPoint(-91),streetPoint(STREET_CUT)],16.15,'existing-jalan-malinja'],
  ['road',[gateLocal(0,-7.3),gateLocal(0,0),streetPoint(0)],14,'gate1-apron']
 ];
}
