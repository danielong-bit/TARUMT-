// Procedural revolve matching the Sculta Rattle CAD rim profile (source ed00cbd).
const RINGS=[[.16,-.035],[.215,-.027],[.25,-.013],[.25,.008],[.241,.02],[.216,.027],[.175,.039],[.1,.055]];
const cache={};
function rimData(seg){
 if(cache[seg])return cache[seg];
 const v=[0,0,-.035],i=[];
 for(const [r,z] of RINGS)for(let k=0;k<seg;k++){const a=k*Math.PI*2/seg;v.push(r*Math.cos(a),r*Math.sin(a),z);}
 v.push(0,0,.055);
 for(let k=0;k<seg;k++)i.push(0,1+(k+1)%seg,1+k);
 for(let b=0;b<RINGS.length-1;b++){
  const o=1+b*seg,n=o+seg;
  for(let k=0;k<seg;k++){const m=(k+1)%seg;i.push(o+k,o+m,n+m,o+k,n+m,n+k);}
 }
 const t=1+(RINGS.length-1)*seg,c=t+seg;
 for(let k=0;k<seg;k++)i.push(t+k,t+(k+1)%seg,c);
 return cache[seg]={v:new Float32Array(v),i};
}
export function coachRimGeometry(T,lite=false){
 const {v,i}=rimData(lite?24:48),g=new T.BufferGeometry();
 g.setAttribute("position",new T.BufferAttribute(v.slice(),3));
 g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
