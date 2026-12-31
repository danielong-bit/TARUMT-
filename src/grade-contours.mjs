import {buildNow} from './build-stages.mjs';
// These generators expose the existing exact sampling and contour order to
// the frame scheduler. The sync exports below drain the same computation for
// tools/tests, while the live guide can yield to input and compositor frames.
function* contourPathStages({ sample, bounds, step = 7, interval = 2, offset = 0, project = (x, z) => [x, z] }) {
 if (typeof sample != "function" || typeof project != "function" || !Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(Number.isFinite) || step <= 0 || interval <= 0 || !Number.isFinite(offset)) throw Error("Invalid relief contour config");
 const [l, n, r, s] = bounds; if (r <= l || s <= n) throw Error("Invalid relief bounds"); const nx = Math.ceil((r - l) / step) + 1, nz = Math.ceil((s - n) / step) + 1;
 if (nx * nz > 9e4) throw Error("Contour grid too dense");
 const x = Array.from({ length: nx }, (_, i) => Math.min(r, l + step * i)), z = Array.from({ length: nz }, (_, i) => Math.min(s, n + step * i)), grid=[];
 let sampled=0;
 for(const q of z){
  const row=[];grid.push(row);
  for(const p of x){
   const h=sample(p,q);row.push(Number.isFinite(h)?h:null);
   if(++sampled===48){sampled=0;yield;}
  }
 }
 const contours = /* @__PURE__ */ new Map(), format = (a, b) => project(a, b).map((v) => Number(v.toFixed(2))).join(" ");
 function tri(points, hs) {
  if (hs.some((h) => h === null)) return; let lo = Math.min(...hs), hi = Math.max(...hs); if (hi - lo < 1e-7) return;
  const first = Math.ceil((lo - offset) / interval), last = Math.floor((hi - offset) / interval); if (last - first > 4e3) throw Error("Too many contour levels"); for (let i = first; i <= last; i++) {
   const h = i * interval + offset, ends = []; for (let k = 0; k < 3; k++) {
    const j = (k + 1) % 3, a = hs[k], b = hs[j]; if (a > h == b > h) continue; const t = (h - a) / (b - a);
    ends.push([points[k][0] + (points[j][0] - points[k][0]) * t, points[k][1] + (points[j][1] - points[k][1]) * t]);
   }
      ends.length !== 2 || Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]) < 5e-3 || (contours.has(i) || contours.set(i, []), contours.get(i).push(`M${format(...ends[0])}L${format(...ends[1])}`));
  }
 }
 let cells=0;
 for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
  const pts = [[x[i], z[j]], [x[i + 1], z[j]], [x[i + 1], z[j + 1]], [x[i], z[j + 1]]], ht = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
  (i + j) % 2 ? (tri([pts[0], pts[1], pts[3]], [ht[0], ht[1], ht[3]]), tri([pts[1], pts[2], pts[3]], [ht[1], ht[2], ht[3]])) : (tri([pts[0], pts[1], pts[2]], [ht[0], ht[1], ht[2]]), tri([pts[0], pts[2], pts[3]], [ht[0], ht[2], ht[3]]));
  if(++cells===32){cells=0;yield;}
 }
 return [...contours].sort((a, b) => a[0] - b[0]).map(([n2, segments]) => ({ level: n2 * interval + offset, major: n2 % 2 === 0, d: segments.join("") }));
}
function contourPaths(options){return buildNow(contourPathStages(options));}
// A small real-height raster, not an invented topographic texture. The same
// world projection used for contours, roads and markers also locates this image.
function* terrainShadeGridStages({sample,bounds,step=5}){
 if(typeof sample!=="function"||!Array.isArray(bounds)||bounds.length!==4||!bounds.every(Number.isFinite)||!Number.isFinite(step)||step<=0)throw Error("Invalid hillshade config");
 const [l,n,r,s]=bounds;if(r<=l||s<=n)throw Error("Invalid hillshade bounds");
 const width=Math.ceil((r-l)/step),height=Math.ceil((s-n)/step);if(width*height>9e4)throw Error("Hillshade grid too dense");
 const dx=(r-l)/width,dz=(s-n)/height,grid=new Float32Array(width*height);let lo=Infinity,hi=-Infinity;
 let sampled=0;
 for(let z=0;z<height;z++)for(let x=0;x<width;x++){const v=sample(l+(x+.5)*dx,n+(z+.5)*dz),i=z*width+x;grid[i]=Number.isFinite(v)?v:NaN;if(Number.isFinite(v)){lo=Math.min(lo,v);hi=Math.max(hi,v);}
  if(++sampled===48){sampled=0;yield;}
 }
 const rgba=new Uint8ClampedArray(width*height*4),span=Math.max(12,hi-lo);
 const g=(x,z,fallback)=>{const h=grid[Math.max(0,Math.min(height-1,z))*width+Math.max(0,Math.min(width-1,x))];return Number.isFinite(h)?h:fallback;};
 let shaded=0;
 for(let z=0;z<height;z++)for(let x=0;x<width;x++){const i=z*width+x,h=grid[i],o=i*4;
  if(++shaded===128){shaded=0;yield;}
  if(!Number.isFinite(h))continue;
  const sx=(g(x+1,z,h)-g(x-1,z,h))/(2*dx),sz=(g(x,z+1,h)-g(x,z-1,h))/(2*dz);
  const light=Math.max(0,Math.min(1,(.65+.49*sx+.58*sz)/Math.hypot(1,sx,sz))),e=(h-lo)/span;
  // Elevation tint and oblique hillshade share the same sampled DEM.
  // Fade only the raster's outer rim; it must not read as a hard rectangle.
  const edge=Math.min(1,(Math.min(x,z,width-1-x,height-1-z)+.45)/4);
  rgba[o]=194+e*32+light*22;rgba[o+1]=216+e*22+light*16;rgba[o+2]=234+e*12+light*10;rgba[o+3]=Math.round(225*edge);
 }
 return {width,height,rgba,bounds:[...bounds]};
}
function terrainShadeGrid(options){return buildNow(terrainShadeGridStages(options));}
function addReliefLayer(svg, paths, shade=null, project=(x,z)=>[x,z]) {
 if (!svg || (!paths.length&&!shade)) return null;
 const ns = "http://www.w3.org/2000/svg", g = svg.ownerDocument.createElementNS(ns, "g");
 g.setAttribute("class", "guide-relief"), g.setAttribute("aria-hidden", "true"), g.setAttribute("pointer-events", "none");
 if(shade&&svg.ownerDocument.createElement){
  const canvas=svg.ownerDocument.createElement("canvas");canvas.width=shade.width;canvas.height=shade.height;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(ctx){const pixels=ctx.createImageData(shade.width,shade.height);pixels.data.set(shade.rgba);ctx.putImageData(pixels,0,0);
   const image=svg.ownerDocument.createElementNS(ns,"image"),[x,z]=project(shade.bounds[0],shade.bounds[1]),[r,s]=project(shade.bounds[2],shade.bounds[3]);
   for(const [k,v] of Object.entries({x,y:z,width:r-x,height:s-z,href:canvas.toDataURL("image/png"),class:"guide-relief-shade",opacity:".96",preserveAspectRatio:"none"}))image.setAttribute(k,String(v));g.append(image);}
 }

 for (const c of paths) { const p = svg.ownerDocument.createElementNS(ns, "path"); p.setAttribute("d", c.d), p.setAttribute("class", c.major ? "major" : "minor"), g.append(p); }
 return svg.prepend(g), g;
}
export { addReliefLayer, contourPaths, terrainShadeGrid, contourPathStages, terrainShadeGridStages };
