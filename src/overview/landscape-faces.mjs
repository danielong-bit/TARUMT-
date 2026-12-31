import {campusLightWeight} from './night-reach.mjs';

// Preserve the original non-indexed triangle order. Night reach is evaluated
// on survey coordinates, before their conversion to Float32 for the GPU.
export function* landscapeFaces(T,faces,district=false){
 let count=0;
 for(const row of faces)count+=row[3]?6:3;
 const position=new Float32Array(count*3),color=new Float32Array(count*3);
 const nightNear=district?new Float32Array(count):null,reach=new Map(),palette=new Map();
 let i=0,n=0;
 function put(p,tint){
  const x=p[0],z=p[2];
  position[i*3]=x;position[i*3+1]=p[1];position[i*3+2]=z;
  color[i*3]=tint.r;color[i*3+1]=tint.g;color[i*3+2]=tint.b;
  if(nightNear){
   let column=reach.get(x);if(!column)reach.set(x,column=new Map());
   let weight=column.get(z);if(weight===undefined)column.set(z,weight=campusLightWeight(x,z));
   nightNear[i]=weight;
  }
  i++;
 }
 for(const [a,b,c,d,hex] of faces){
  if((n++&255)===0)yield;
  let tint=palette.get(hex);if(!tint)palette.set(hex,tint=new T.Color(hex));
  put(a,tint);put(b,tint);put(c,tint);
  if(d){put(c,tint);put(d,tint);put(a,tint);}
 }
 if(!district)return {position,color};
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(position,3));
 geo.computeVertexNormals();
 return {position,color,nightNear,normal:geo.attributes.normal.array};
}

export function prependFloats(head,tail){
 if(!head)return new Float32Array(tail);
 const out=new Float32Array(head.length+tail.length);
 out.set(head);out.set(tail,head.length);return out;
}
