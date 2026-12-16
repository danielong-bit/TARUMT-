import {campusProfile} from '../campus-height.mjs';
// Purely visual surface: bake the existing grade into the small documented
// forecourt, with no SupportField entries, collider, terrain cut or road edit.
export function fitVtarApron(T,a,b,datum){
 const floor=(u,v)=>campusProfile(...b.point(u,v));
 const P=[],U=[],I=[],range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+i*(b-a)/n);
 const vertex=(u,v,y)=>{const p=b.point(u,v),id=P.length/3;P.push(p[0],y,p[1]);U.push(u/7,v/7);return id;};
 function rows(vs,n,left,right,top){
  const base=P.length/3;
  vs.forEach((v,j)=>range(left(v),right(v),n).forEach((u,i)=>vertex(u,v,top(u,v))));
  for(let j=0;j<vs.length-1;j++)for(let i=0;i<n;i++){
   const k=base+j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
  }
 }
 function strip(points,top,bottom){
  let last=-1;
  for(const [u,v] of points){
   const y=top(u,v),id=vertex(u,v,y);vertex(u,v,bottom(u,v,y));
   if(last>=0)I.push(last,id,last+1,last+1,id,id+1);
   last=id;
  }
 }
 function flush(name,color){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P.splice(0),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(U.splice(0),2));g.setIndex(I.splice(0));
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const m=a.mat(name,color).clone();m.side=T.DoubleSide;
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;o.userData.leaveUnchanged=true;a.scene.add(o);
 }
 const blend=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
 const left=v=>-15.9+10.2*blend(v,7.55,21.0);
 const right=v=>15.9-10.2*blend(v,7.55,21.0);
 const apron=(u,v)=>floor(u,v)+.036+.025*(1-blend(v,3.225,4.55));
 const spans=[3.225,3.8,4.55,5.20,6.0,6.7,7.55,8.4,9.4,10.4,11.4,12.4,13.4,14.4,15.4,16.4,17.5,18.65,19.8,21.0];
 rows(spans,26,left,right,apron);
 for(const edge of [left,right])strip(spans.map(v=>[edge(v),v]),apron,(u,v,y)=>y-.149);
 strip(range(left(21.0),right(21.0),26).map(u=>[u,21.0]),apron,(u,v,y)=>y-.149);
 flush('VTAR · fitted forecourt paving','#777872');
 // Retaining skirt under the façade and the low return wing. Positive
 // exposed height changes with terrain, never with the level eaves.
 const wallPaths=[
  range(-12.9,16.22,42).map(u=>[u,3.219]),
  range(3.21,-3.20,11).map(v=>[16.22,v]),
  range(-3.20,3.21,11).map(v=>[-16.19,v]),
  range(3.21,12.474,16).map(v=>[-16.217,v]),
  range(12.474,3.21,16).map(v=>[-10.603,v]),
  range(-16.217,-10.603,11).map(u=>[u,12.474])
 ];
 for(const path of wallPaths)strip(path,()=>datum+.186,(u,v,y)=>Math.min(y-.025,floor(u,v)-.132));
 // A little bevel-shaped toe at the dark closed reception line, paved to
 // the old grade. Project it only just past the existing solid core.
 const lip=(u,v)=>floor(u,v)+.035+(.070-.035)*(1-blend(v,3.219,3.432));
 rows([3.219,3.432],13,()=>-3.88,()=>4.95,lip);
 flush('VTAR · grounded concrete skirting','#a59b8a');
 // Small vinyl stripe ends follow the paving, not individual lawn centres.
 for(const u of [-1.44,2.44]){
  rows(range(4.47,8.55,12),1,()=>u-.038,()=>u+.038,(x,v)=>apron(x,v)+.010);
  rows([8.51,8.59],5,()=>u-.30,()=>u+.30,(x,v)=>apron(x,v)+.010);
 }
 flush('VTAR · forecourt marking paint','#a48b36');
}
