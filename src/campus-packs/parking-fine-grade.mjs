// Subdivide only the few original terrain facets whose official hardstand
// exceeds the standing-contact tolerance; adjacent facets share midpoint IDs.
export function tightenLotGrade(T,g,indices,grade,isNear,visible,tol=.023){
 const p=g.getAttribute('position'),uv=g.getAttribute('uv'),c=g.getAttribute('color');
 const xyz=Array.from(p.array),st=Array.from(uv.array),rgb=Array.from(c.array);
 let tris=indices,added=0;const value=new Map(),mid=new Map();
 const height=(x,z)=>{const key=x.toFixed(6)+':'+z.toFixed(6);if(!value.has(key))value.set(key,grade(x,z));return value.get(key);};
 const edge=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
 function midpoint(a,b){const key=edge(a,b);if(mid.has(key))return mid.get(key);
   const i=xyz.length/3,x=(xyz[3*a]+xyz[3*b])*.5,z=(xyz[3*a+2]+xyz[3*b+2])*.5;
   xyz.push(x,isNear(x,z)?height(x,z):(xyz[3*a+1]+xyz[3*b+1])*.5,z);
   for(let j=0;j<2;j++)st.push((st[2*a+j]+st[2*b+j])*.5);
   for(let j=0;j<3;j++)rgb.push((rgb[3*a+j]+rgb[3*b+j])*.5);
   mid.set(key,i);return i;}
 for(let pass=0;pass<5;pass++){const split=new Set();
  for(let k=0;k<tris.length;k+=3){const ids=tris.slice(k,k+3),x=ids.map(i=>xyz[3*i]),z=ids.map(i=>xyz[3*i+2]),y=ids.map(i=>xyz[3*i+1]);
   const d=(i,j)=>Math.hypot(x[i]-x[j],z[i]-z[j]),lens=[d(0,1),d(1,2),d(2,0)],e=lens.indexOf(Math.max(...lens));
   if(lens[e]<.4)continue;
   for(const [a,b]of [[.5,.5],[0,.5],[.5,0],[1/3,1/3],[.75,.125],[.125,.75],[.125,.125],[.25,.5],[.5,.25],[.25,.25],[.75,.25],[.25,.75],[.25,0],[0,.25],[0,.75],[.75,0]]){
    const u=1-a-b,px=x[0]*a+x[1]*b+x[2]*u,pz=z[0]*a+z[1]*b+z[2]*u;
    if(!visible(px,pz)||Math.abs(y[0]*a+y[1]*b+y[2]*u-height(px,pz))<=tol)continue;
    const which=u===0?0:a===0?1:b===0?2:e;split.add(edge(ids[which],ids[(which+1)%3]));
   }
  }
  if(!split.size)break;
  const next=[];for(let k=0;k<tris.length;k+=3){
   const ix=tris.slice(k,k+3),flags=ix.map((i,j)=>split.has(edge(i,ix[(j+1)%3]))),n=flags.filter(Boolean).length;
   if(!n){next.push(...ix);continue;}
   let j=n===2?flags.indexOf(false):flags.indexOf(true),[a,b,c]=[ix[j],ix[(j+1)%3],ix[(j+2)%3]];
   if(n===1){const p=midpoint(a,b);next.push(a,p,c,p,b,c);}
   else if(n===2){const p=midpoint(b,c),q=midpoint(c,a);next.push(a,b,q,b,p,q,q,p,c);}
   else{const p=midpoint(a,b),q=midpoint(b,c),r=midpoint(c,a);next.push(a,p,r,p,b,q,r,q,c,p,q,r);}
  }
  added+=(next.length-tris.length)/3;tris=next;
 }
 if(added){
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(st,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.deleteAttribute('normal');
 }
 return {indices:tris,added};
}
