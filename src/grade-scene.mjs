import {prepareParkingGround,surfaceParkingGround} from './campus-packs/parking-ground.mjs';
import {buildNow} from './build-stages.mjs';
import { groundData } from "./ground-data.mjs";
import { roadStages } from "./refine-road.mjs";
const tiny = 1e-5;
function makeCampusGround(T, profile, options={}) {
 const {material,preparedGround,groundStats}=options;
 let data=preparedGround??groundData(profile,options);
 if(material?.name==='laterite'&&!data.parking)data=prepareParkingGround(data,profile);
 if(preparedGround && groundStats)Object.assign(groundStats,data.stats);
 const g=new T.BufferGeometry();
 for(const [name,size] of [['position',3],['uv',2],['color',3]])g.setAttribute(name,new T.BufferAttribute(data[name],size));
 g.setIndex(new T.BufferAttribute(data.index,1));
 if(data.normal&&data.bounds){
  const {min,max,center,radius}=data.bounds;
  g.setAttribute('normal',new T.BufferAttribute(data.normal,3));
  g.boundingBox=new T.Box3(new T.Vector3().fromArray(min),new T.Vector3().fromArray(max));
  g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(center),radius);
 }else{
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 const tinted = material?.clone(); tinted && (tinted.vertexColors = !0); const mesh = new T.Mesh(g, tinted); if(data.parking)surfaceParkingGround(T,mesh,data.parking); return mesh.name = "V7 \xB7 terrain mesh", mesh.receiveShadow = !0, mesh;
}
const pathMesh = (o) => /^Campus streets \/ /.test(o.name) || o.userData.gradeSurface === !0 || /^(?:Campus|V7) \/ .*?(?:pavement|road|walkway|path)/i.test(o.name), flatRoad = (m) => /asphalt|long road|road edge|road paint|laterite/i.test(m?.name ?? "");
function gradeLegacyScene(...args){return buildNow(gradeStages(...args));}
export function* gradeStages(T, { roots, grade, makeGround = !0, cutRects = [], refineRects = [], pads = [], preparedGround, roadPlayerBed, lite = !1, adaptiveGround = !0 } = {}) {
 if (!Array.isArray(roots) || typeof grade != "function") throw Error("Invalid grading scene");
 const stats = { groundMeshes: 0, layoutBatches: 0, deformedVertices: 0, rigid: 0, instances: 0 }, heights = new WeakMap(), refined = yield* roadStages(T, { heights, roots, grade, lite, tolerance:lite?.021:.012, roadTolerance:lite?.014:.012, stats: stats.roads = {} }), pos = new T.Vector3(), center = new T.Vector3(), origin = new T.Vector3(), step = new T.Matrix4(), inverse = new T.Matrix4(), bbox = new T.Box3();
 yield;
 function selection(o) { return pads.find((p) => p.names?.some((name) => typeof name == "string" ? o.name.startsWith(name) : name.test(o.name))); }
 function rigid(o, y) { Math.abs(y) < tiny || (o.getWorldPosition(pos), pos.y += y, o.parent && o.parent.worldToLocal(pos), o.position.copy(pos), o.updateWorldMatrix(!1, !0), stats.rigid++); }
 function planeCopy(o) {
  const g = o.geometry; if (!o.userData.gradeSurface && !flatRoad(o.material) || g.type !== "PlaneGeometry") return null;
  const sx = o.getWorldScale(new T.Vector3()), nx = Math.max(1, Math.min(140, Math.ceil(sx.x / 4))), ny = Math.max(1, Math.min(140, Math.ceil(sx.y / 4)));
  return new T.PlaneGeometry(g.parameters.width, g.parameters.height, nx, ny);
 }
 function* bend(o, geometry) {
  const sampled=heights.get(o);
  geometry ??= o.geometry.clone(); const v = geometry.getAttribute("position"), orig=roadPlayerBed && /^Campus streets \/ [^:]+:[^:]+:0$/.test(o.name) ? v.clone() : null; if (!(!v || v.count < 3)) {
   inverse.copy(o.matrixWorld).invert(); for (let i = 0; i < v.count; i++){
    if((i&511)===0)yield;
    pos.fromBufferAttribute(v, i).applyMatrix4(o.matrixWorld), pos.y += sampled?.[i] ?? grade(pos.x, pos.z), pos.applyMatrix4(inverse), v.setXYZ(i, pos.x, pos.y, pos.z);
   }
   if(orig)roadPlayerBed.collect(orig,v,geometry.index,o.matrixWorld);
   v.needsUpdate = !0, geometry.computeVertexNormals(), geometry.computeBoundingBox(), geometry.computeBoundingSphere(), o.geometry = geometry, stats.deformedVertices += v.count, stats.layoutBatches++;
  }
 }
 function* visit(o) {
  if(++processed%64===0)yield;
  if (o.userData.leaveUnchanged) return; const manual = o.userData.gradeAnchor;
  if (Array.isArray(manual) && manual.length === 2 && manual.every(Number.isFinite)) { rigid(o, grade(manual[0], manual[1])); return; }
  const pin = selection(o); if (pin) { rigid(o, grade(pin.x, pin.z) + (pin.extraY ?? 0)); return; }
  if (o.isInstancedMesh && o.count) {
   inverse.copy(o.matrixWorld).invert(); for (let i = 0; i < o.count; i++) {
    if((i&255)===0)yield;
    o.getMatrixAt(i, step), origin.setFromMatrixPosition(step).applyMatrix4(o.matrixWorld); const fit = o.userData.instanceGradePads?.[i], y = fit ? grade(fit[0], fit[1]) : grade(origin.x, origin.z);
    Math.abs(y) < tiny || (origin.y += y, origin.applyMatrix4(inverse), step.setPosition(origin), o.setMatrixAt(i, step), stats.instances++);
   }
   o.instanceMatrix.needsUpdate = !0, o.computeBoundingSphere(), o.computeBoundingBox();
  } else if (o.isMesh && o.geometry?.isBufferGeometry) {
   if (makeGround && o.material?.name === "laterite" && o.geometry.type === "PlaneGeometry" && Math.min(o.getWorldScale(new T.Vector3()).x, o.getWorldScale(new T.Vector3()).y) > 1e3) {
    if (stats.groundMeshes > 0) throw Error("More than one base campus ground plane");
    const revised = makeCampusGround(T, grade, { step: lite ? 5 : 3.5, material: o.material, preparedGround, cutRects, refineRects, adaptiveGround, groundStats: stats.ground = {} }), parent = o.parent;
    parent.add(revised), parent.remove(o), stats.groundMeshes++; return;
   }
   if (pathMesh(o) || flatRoad(o.material)) { yield* bend(o, refined.get(o) ?? planeCopy(o)); return; }
   o.geometry.boundingBox || o.geometry.computeBoundingBox(), bbox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(center); const y = grade(center.x, center.z);
   Number.isFinite(y) && rigid(o, y);
  } else for (const child of o.children.slice()) yield* visit(child);
 }
 let processed=0;
 for(const root of roots){
  root.updateWorldMatrix(true,false);
  for(const child of root.children.slice()){
   child.updateWorldMatrix(false,true);
   yield* visit(child);
  }
 }
 return stats;
}
export { gradeLegacyScene, makeCampusGround };
