/**
 * Conforming adaptive subdivision for the campus street writer's indexed
 * mode-0 roadbed, paving, markings and curb batches. All heights stay local
 * until grade-scene applies the one world-space deformation. Adjacent faces
 * share edge decisions even across draw-cell, UV or vertex-colour seams.
 * Does not change source geometry, move scene objects, or add any draw calls.
 * All refinement rounds are atomic. If a profile were too rough to finish,
 * preserve the previous conforming result and report the limit in stats.
 * Geometry growth is bounded by 50 bytes per additional triangle:
 * at most one new XYZ, RGB, UV and normal vertex (44 B) + three U16s (6 B).
 */
export function prepareCampusRoads(T,{roots,grade,lite=false,tolerance=lite?.019:.012,maxSpan=7,minSpan=.22,stats=null}={}){
 if(typeof grade!=='function'||!Array.isArray(roots)||!(tolerance>0&&maxSpan>minSpan&&minSpan>0))throw Error('Invalid road grading inputs');
 const out=new Map(),items=[];
 for(const root of roots){
  root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.userData.leaveUnchanged||!/^Campus streets \/ [^:]+:[^:]+:0$/.test(o.name))return;
   const g=o.geometry,{position:p,uv:u,color:c}=g.attributes;
   if(!g.index||!p||!u||!c||g.groups.length||p.itemSize!==3||u.itemSize!==2||c.itemSize!==3)return;
   o.updateWorldMatrix(true,false);
   items.push({o,p:Array.from(p.array),u:Array.from(u.array),c:Array.from(c.array),j:g.index.array,ids:[],cache:new Map(),w:o.matrixWorld.elements});
  });
 }
 if(!items.length)return out;
 const faceLimit=lite?37000:51000;
 let capped=false;
 const lower=minSpan**2,upper=maxSpan**2,coords=new Map(),xs=[],zs=[],ys=[],edgeError=new Map();
 const fr=Math.fround;
 // Longitudinal strokes are .014 or .015 above asphalt. On these layers
 // keep the full-detail tolerance even in lite mode so a steep cross slope
 // does not eat the line. Shared edges inherit the stricter decision.
 const road=[],asphalt=fr(.066),dash=fr(.080),stripe=fr(.081),walk=fr(.055);
 const roadLimit=Math.min(.012,tolerance);
 const height=(x,z)=>{
  const h=grade(x,z);
  if(!Number.isFinite(h))throw Error('Non-finite road grade');
  return h;
 };
 let added=0,samples=0,rounds=0,mirrors=0,initial=0,addedFaces=0;
 // Store a canonical ID per world XZ location, never weld the actual vertices:
 // each material and side still gets its own original UV, RGB, local height.
 function point(b,i){
  const k=3*i,p=b.p,w=b.w;
  const x=w[0]*p[k]+w[4]*p[k+1]+w[8]*p[k+2]+w[12],z=w[2]*p[k]+w[6]*p[k+1]+w[10]*p[k+2]+w[14];
  let row=coords.get(x);if(!row)coords.set(x,row=new Map());
  let n=row.get(z);
  if(n===undefined){n=xs.length;row.set(z,n);xs.push(x);zs.push(z);ys.push(height(x,z));samples++;}
  else mirrors++;
  const y=p[k+1];
  // On the Arena's west side (apron radius 30.28, half-straight 12.5)
  // .055 paving passes just .016 above the independently fitted podium.
  // Use the same shared-edge limit as asphalt, without lifting the path.
  const apronEdge=y===walk&&x>=-34&&x<=-27&&Math.abs(z)<16;
  if(lite&&(y===asphalt||y===dash||y===stripe||apronEdge))road[n]=true;
  b.ids[i]=n;
 }
 function atMid(b,i,j){
  const code=key(i,j),known=b.cache.get(code);
  if(known!==undefined)return known;
  const {p,c,u}=b,n=p.length/3;
  for(let t=0;t<3;t++){p.push(fr((p[3*i+t]+p[3*j+t])*.5));c.push(fr((c[3*i+t]+c[3*j+t])*.5));}
  for(let t=0;t<2;t++)u.push(fr((u[2*i+t]+u[2*j+t])*.5));
  point(b,n);b.cache.set(code,n);added++;
  return n;
 }
 const d2=(a,b)=>(xs[a]-xs[b])**2+(zs[a]-zs[b])**2;
 const key=(a,b)=>a<b?a*1048576+b:b*1048576+a;
 function wrong(i,j,length){
  if(length<=lower)return false;
  if(length>upper)return true;
  const code=key(i,j),stored=edgeError.get(code);
  if(stored!==undefined)return stored;
  const a=xs[i],b=zs[i],c=xs[j],d=zs[j],u=ys[i],v=ys[j];
  samples++;const mid=height((a+c)*.5,(b+d)*.5);
  const limit=road[i]&&road[j]?roadLimit:tolerance;
  let yes=Math.abs(mid-(u+v)*.5)>limit;
  if(!yes&&length>1.25){
   samples+=2;
   const x=height(.75*a+.25*c,.75*b+.25*d),z=height(.25*a+.75*c,.25*b+.75*d);
   yes=Math.abs(x-(.75*u+.25*v))>limit||Math.abs(z-(.25*u+.75*v))>limit;
  }
  edgeError.set(code,yes);return yes;
 }
 function check(mark,i,j,k){
  const a=d2(i,j),b=d2(j,k),c=d2(k,i),long=Math.max(a,b,c);
  if(long<=lower)return;
  const A=wrong(i,j,a),B=wrong(j,k,b),C=wrong(k,i,c);
  if(!A&&!B&&!C){
   const area=Math.abs((xs[j]-xs[i])*(zs[k]-zs[i])-(xs[k]-xs[i])*(zs[j]-zs[i]));
   if(area<.034||area<.006*long)return;
   samples++;const m=height((xs[i]+xs[j]+xs[k])/3,(zs[i]+zs[j]+zs[k])/3);
   const limit=road[i]&&road[j]&&road[k]?roadLimit:tolerance;
   if(Math.abs(m-(ys[i]+ys[j]+ys[k])/3)<=limit)return;
  }
  // Mark the longest edge as well as every failing edge. This avoids
  // repeatedly shaving one end off a thin painted stripe or tapered cap.
  if(A||a===long)mark.add(key(i,j));
  if(B||b===long)mark.add(key(j,k));
  if(C||c===long)mark.add(key(k,i));
 }
 for(const b of items){
  const n=b.p.length/3;initial+=n;
  for(let i=0;i<n;i++)point(b,i);
  b.todo=b.j;
 }
 for(;rounds<18;rounds++){
  const mark=new Set();
  for(const b of items){
   const t=b.todo,q=b.ids;
   for(let i=0;i<t.length;i+=3)check(mark,q[t[i]],q[t[i+1]],q[t[i+2]]);
  }
  if(!mark.size)break;
  // Three marked edges yield four children; two yield three; one yields
  // two. Count before writing ANY cell so the cap cannot split a seam.
  let delta=0;
  for(const b of items){
   const j=b.j,q=b.ids,mask=b.mask=new Uint8Array(j.length/3);
   let growth=0;
   for(let t=0;t<j.length;t+=3){
    const i=q[j[t]],h=q[j[t+1]],k=q[j[t+2]];
    const ab=mark.has(key(i,h)),bc=mark.has(key(h,k)),ca=mark.has(key(k,i));
    mask[t/3]=ab|(bc<<1)|(ca<<2);
    growth+=ab+bc+ca;
   }
   delta+=growth;
   if(addedFaces+delta>faceLimit||b.p.length/3+growth>=65535){capped=true;break;}
  }
  if(capped)break;
  for(const b of items){
   const j=b.j,ids=b.ids,next=[],todo=[];
   function put(i,h,k){next.push(i,h,k);todo.push(i,h,k);}
   function pair(i,h,k,a,c){
    put(a,h,c);
    if(d2(ids[i],ids[c])<=d2(ids[a],ids[k])){put(i,a,c);put(i,c,k);}
    else{put(i,a,k);put(a,c,k);}
   }
   for(let t=0;t<j.length;t+=3){
    const i=j[t],h=j[t+1],k=j[t+2],m=b.mask[t/3];
    if(!m){next.push(i,h,k);continue;}
    const ab=m&1,bc=m&2,ca=m&4;
    const a=ab?atMid(b,i,h):-1,c=bc?atMid(b,h,k):-1,e=ca?atMid(b,k,i):-1;
    if(ab&&bc&&ca){put(i,a,e);put(a,h,c);put(e,c,k);put(a,c,e);}
    else if(ab&&bc)pair(i,h,k,a,c);
    else if(bc&&ca)pair(h,k,i,c,e);
    else if(ca&&ab)pair(k,i,h,e,a);
    else if(ab){put(i,a,k);put(a,h,k);}
    else if(bc){put(h,c,i);put(c,k,i);}
    else{put(k,e,h);put(e,i,h);}
   }
   addedFaces+=(next.length-j.length)/3;
   b.j=next;b.todo=todo;
  }
 }
 for(const b of items){
  if(b.j.length===b.o.geometry.index.array.length)continue;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
  g.setIndex(b.j);out.set(b.o,g);
 }
 if(stats)Object.assign(stats,{eligible:items.length,batches:out.size,rounds,samples,mirrors,initial,added,addedFaces,canonical:xs.length,maxSpan,tolerance,faceLimit,capped:capped||rounds===18,extraBytes:44*added+6*addedFaces});
 return out;
}
