/**
 * Subdivide curved terrain locally before geometry upload. No new layer or
 * collider is added. Every cut lacks indices BEFORE subdivision, so no child
 * can span a cutout. Flat ground and the distant landscape stay coarse.
 */
export function refineGround({pos,idx,uv,rgb,profile,datum,lite=false,cutRects=[],area=[-324,-153,383,204],tolerance=lite?.034:.026,minSpan=.09,stats=null}){
 if(![datum,tolerance,minSpan,...area].every(Number.isFinite)||tolerance<=0||minSpan<=0||area[0]>=area[2]||area[1]>=area[3])throw Error('Invalid ground refinement');
 const initial=pos.length/3,faces=idx.length/3,limit=lite?65500:95000;
 const left=area[0],top=area[1],right=area[2],bottom=area[3],short=minSpan**2;
 const inside=i=>pos[3*i]>=left&&pos[3*i]<=right&&pos[3*i+2]>=top&&pos[3*i+2]<=bottom;
 const keep=[],near=[],exam=[],cached=new Map();
 const spatial=(i,j)=>(pos[3*i]-pos[3*j])**2+(pos[3*i+2]-pos[3*j+2])**2;
 const radix=1048576,key=(i,j)=>i<j?i*radix+j:j*radix+i;
 let samples=0,rounds=0,capped=false;
 // A sill or retaining edge can intentionally overlap the original cut
 // margin by only millimetres. Do not split an already conforming edge
 // solely because the other side of the triangle is curved. Preserve
 // short construction overlaps up to .05 game units on an existing rim;
 // actively curved edges still subdivide, avoiding tapered slivers.
 const cutEdges=cutRects.map(r=>[r.x-r.w/2,r.x+r.w/2,r.z-r.d/2,r.z+r.d/2]);
 function onCut(code){
  const i=Math.floor(code/radix),j=code-i*radix;
  const x=pos[3*i],z=pos[3*i+2],u=pos[3*j],v=pos[3*j+2];
  if(x!==u&&z!==v)return false;
  for(const [a,b,c,d] of cutEdges){
   if(x===u&&(x===a||x===b)&&Math.min(z,v)>=c&&Math.max(z,v)<=d)return true;
   if(z===v&&(z===c||z===d)&&Math.min(x,u)>=a&&Math.max(x,u)<=b)return true;
  }
  return false;
 }
 function sample(x,z){
  samples++;const h=profile(x,z);
  if(!Number.isFinite(h))throw Error('Non-finite ground grade');
  return h+datum;
 }
 // Keep incident boundary triangles in the active mesh to accept splits,
 // but only triangles completely in bounds may originate a split.
 for(let t=0;t<idx.length;t+=3){
  const a=idx[t],b=idx[t+1],c=idx[t+2];
  const mask=inside(a)+inside(b)+inside(c);
  (mask?near:keep).push(a,b,c);
  if(mask===3)exam.push(a,b,c);
 }
 function wrong(i,j,d){
  if(d<=short)return false;
  const code=key(i,j),value=cached.get(code);
  if(value!==undefined)return value;
  const a=3*i,b=3*j,x=pos[a],y=pos[a+1],z=pos[a+2],u=pos[b],v=pos[b+1],w=pos[b+2];
  let bad=Math.abs(sample((x+u)/2,(z+w)/2)-(y+v)/2)>tolerance;
  if(!bad&&d>2.25){
   bad=Math.abs(sample(.75*x+.25*u,.75*z+.25*w)-(.75*y+.25*v))>tolerance ||
       Math.abs(sample(.25*x+.75*u,.25*z+.75*w)-(.25*y+.75*v))>tolerance;
  }
  cached.set(code,bad);return bad;
 }
 function inspect(marks,i,j,k){
  const a=spatial(i,j),b=spatial(j,k),c=spatial(k,i),long=Math.max(a,b,c);
  if(long<=short)return;
  const ab=wrong(i,j,a),bc=wrong(j,k,b),ca=wrong(k,i,c);
  if(!ab&&!bc&&!ca){
   const x=(pos[i*3]+pos[j*3]+pos[k*3])/3,y=(pos[i*3+1]+pos[j*3+1]+pos[k*3+1])/3,z=(pos[i*3+2]+pos[j*3+2]+pos[k*3+2])/3;
   if(Math.abs(sample(x,z)-y)<=tolerance)return;
  }
  // Also bisect a longest edge to avoid peeling a succession of slivers.
  if(ab||a===long)marks.set(key(i,j),-1);
  if(bc||b===long)marks.set(key(j,k),-1);
  if(ca||c===long)marks.set(key(k,i),-1);
 }
 let triangles=near,todo=exam;
 for(;rounds<12;rounds++){
  const mids=new Map();
  for(let k=0;k<todo.length;k+=3)inspect(mids,todo[k],todo[k+1],todo[k+2]);
  if(cutEdges.length)for(const code of mids.keys())if(onCut(code)){
   const i=Math.floor(code/radix),j=code-i*radix;
   const p=i*3,q=j*3;
   const mid=sample((pos[p]+pos[q])/2,(pos[p+2]+pos[q+2])/2);
   if(Math.abs(mid-(pos[p+1]+pos[q+1])/2)<.05)mids.delete(code);
  }
  if(!mids.size)break;
  if(pos.length/3+mids.size>limit){capped=true;break;}
  // A single height and index for every marked edge. Adjacent faces always
  // split together, including the final round that fits in the budget.
  for(const code of mids.keys()){
   const i=Math.floor(code/radix),j=code-i*radix,p=i*3,q=j*3;
   const x=(pos[p]+pos[q])/2,z=(pos[p+2]+pos[q+2])/2;
   mids.set(code,pos.length/3);
   pos.push(x,sample(x,z),z);
   uv.push((uv[2*i]+uv[2*j])/2,(uv[2*i+1]+uv[2*j+1])/2);
   for(let k=0;k<3;k++)rgb.push((rgb[p+k]+rgb[q+k])/2);
  }
  const next=[];todo=[];
  function put(i,j,k){
   next.push(i,j,k);
   if(inside(i)&&inside(j)&&inside(k))todo.push(i,j,k);
  }
  function pair(i,j,k,a,b){
   put(a,j,b);
   if(spatial(i,b)<spatial(a,k)){put(i,a,b);put(i,b,k);}
   else{put(i,a,k);put(a,b,k);}
  }
  for(let t=0;t<triangles.length;t+=3){
   const i=triangles[t],j=triangles[t+1],k=triangles[t+2],a=mids.get(key(i,j)),b=mids.get(key(j,k)),c=mids.get(key(k,i));
   if(a&&b&&c){put(i,a,c);put(a,j,b);put(c,b,k);put(a,b,c);}
   else if(a&&b)pair(i,j,k,a,b);
   else if(b&&c)pair(j,k,i,b,c);
   else if(c&&a)pair(k,i,j,c,a);
   else if(a){put(i,a,k);put(a,j,k);}
   else if(b){put(j,b,i);put(b,k,i);}
   else if(c){put(k,c,j);put(c,i,j);}
   else next.push(i,j,k);
  }
  triangles=next;
 }
 const result=rounds?keep.concat(triangles):idx;
 if(stats)Object.assign(stats,{initial,faces,added:pos.length/3-initial,addedFaces:result.length/3-faces,rounds,samples,limit,tolerance,capped:capped||rounds===12});
 return result;
}
