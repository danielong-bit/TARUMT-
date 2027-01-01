import {buildNow} from './build-stages.mjs';
// Keep architecture visible across the quad. Interior fittings and small
// rail/furniture batches do not need the same range as a building shell.
function viewRange(o,r,lite){
 const fine=/interiors|interior detail|near fixtures|furniture|study pods|lab desks|dining|stall|counter|utensil|menu|chair|table|bench|screen/i.test((o.parent?.name??'')+' '+o.name+' '+(o.material?.name??''));
 const range=r<.55?32:r<2?49:r<7?74:r<19?111:r<32?148:199;
 return 10+(fine?Math.min(range,26+r):range)*(lite?.78:1);
}
function viewCells(T, roots, lite) {
 return buildNow(viewCellStages(T,roots,lite));
}
export function* viewCellStages(T,roots,lite){
 const bins = /* @__PURE__ */ new Map(), largeList = [], ball = new T.Sphere();
 function register(o){
   if (!o.isMesh || o.isSkinnedMesh || o.layers.mask !== 1 || !o.frustumCulled || !o.geometry?.attributes?.position) return; const src = o.isInstancedMesh ? o : o.geometry;
   if (src.boundingSphere || src.computeBoundingSphere(), ball.copy(src.boundingSphere).applyMatrix4(o.matrixWorld), !Number.isFinite(ball.radius)) return;
   if (ball.radius > 62) {
    if (ball.radius <= 180 && !o.name.startsWith("V7 \xB7 terrain") && !o.name.startsWith("Ground / "))
     largeList.push({ o, x: ball.center.x, z: ball.center.z, r: ball.radius, on: !0 });
    return;
   }
   const x = Math.round(ball.center.x / 12) * 12, z = Math.round(ball.center.z / 12) * 12, dist = viewRange(o, ball.radius, lite), key = x + " " + z + " " + dist, pad = ball.radius + 8.5;
   let bin = bins.get(key);
   if (!bin) { bin = { x, z, dist, pad, list: [], on: !0 }; bins.set(key, bin); }
   else if (pad > bin.pad) bin.pad = pad;
   bin.list.push(o);
 }
 // Preserve Three's depth-first order while spreading sphere computation
 // over startup frames. No scene mutations during registration.
 const stack=[];
 let seen=0;
 for(const root of roots){
  root.updateMatrixWorld(true);
  yield;
  stack.push(root);
  while(stack.length){
   const o=stack.pop();
   register(o);
   for(let i=o.children.length-1;i>=0;i--)stack.push(o.children[i]);
   if(++seen%64===0)yield;
  }
 }
 const binList = [...bins.values()];
 let scout=null;
 let px = 1 / 0, pz = 1 / 0, lastFogR = -1;
 function update(x, z, density = 0){
  if (!Number.isFinite(x) || !Number.isFinite(z)) return;
  const fogR = Number.isFinite(density) && density > 0 ? 2.65 / Math.max(0.001, density) : 1 / 0;
  if ((x - px) ** 2 + (z - pz) ** 2 < 4 && (fogR === lastFogR || Math.abs(fogR - lastFogR) < 6)) return;
  px = x, pz = z, lastFogR = fogR;
  scout?.(x,z,binList);
  for (let i = 0; i < binList.length; i++) {
   const b = binList[i], dx = x - b.x, dz = z - b.z, eff = fogR < 1 / 0 ? Math.min(b.dist, fogR + b.pad) : b.dist, lim = b.on ? eff + 6 : eff, on = dx * dx + dz * dz < lim * lim;
   if (on !== b.on) { b.on = on; const mask = on ? 1 : 0; for (let j = 0; j < b.list.length; j++) b.list[j].layers.mask = mask; }
  }
  for (let i = 0; i < largeList.length; i++) {
   const m = largeList[i], lim = fogR === 1 / 0 ? 1 / 0 : fogR + m.r + (m.on ? 6 : 0), on = lim === 1 / 0 || (x - m.x) ** 2 + (z - m.z) ** 2 < lim * lim;
   if (on !== m.on) { m.on = on; m.o.layers.mask = on ? 1 : 0; }
  }
 }
 // Find cells the player can enter without ever switching a live layer.
 // Closest approach to the segment also catches short-range furnishings
 // that would already be behind the player at the end of the run.
 update.ahead=(x,z,yaw,distance)=>{
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw),result=new Set();
  Object.defineProperty(result,'watchCells',{value:fn=>{scout=fn;}});
  for(const b of binList){
   if(b.on)continue;
   const u=b.x-x,v=b.z-z,t=Math.max(0,Math.min(distance,u*dx+v*dz));
   if((u-t*dx)**2+(v-t*dz)**2>(b.dist+6)**2)continue;
   for(const mesh of b.list)result.add(mesh);
  }
  return result;
 };
 return update;
}
export { viewCells };
