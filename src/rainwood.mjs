import {gatePoint,gateCenter} from './gate-alignment.mjs';
// Existing closed hedges host both tree bases. Roots on the drive taper into the road.
export function rainwood(T,scene,after,grade){
 const crowns=[], anchors=[],origin=(x,z)=>gatePoint(x+gateCenter[0],z+gateCenter[1]);
 let seed=2126;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [phase,root] of [[0,scene],[1,after]]){
  const vertices=[],tri=[],tints=[];
  function limb(pts,rad,rough=1){
   const curve=new T.CatmullRomCurve3(pts),N=pts.length*3, n=rad>.3?13:7;
   const frames=curve.computeFrenetFrames(N,false),start=vertices.length/3;
   for(let j=0;j<=N;j++){
    const t=j/N,c=curve.getPointAt(t);
    for(let i=0;i<n;i++){
     const a=i*6.283185/n,k=start+j*n+i,l=start+j*n+(i+1)%n;
     const r=rad*(1-.945*t)*(.96+.115*Math.sin(5*a+t*3)+.13*rand())*(1+.27*Math.exp(-t*19));
     const p=c.clone().addScaledVector(frames.normals[j],r*Math.cos(a)).addScaledVector(frames.binormals[j],r*Math.sin(a));
     const v=(.49+.34*rand()+.17*Math.sin(5*a+t*3))*rough;
     vertices.push(p.x,p.y,p.z);tints.push(v,v*(.91+.11*rand()),v*.81);
     if(j)tri.push(k-n,l-n,k,l-n,l,k);
    }
   }
  }
  for(const [x,z,scale] of [[-14.41,8.15,1],[14.87,4.5,.73]]){
   const [u,v]=origin(x,z),h=grade(u,v);
   const pos=(a,b,c)=>{const [X,Z]=origin(x+a*scale,z+c*scale);return new T.Vector3(X,h+b*scale,Z)};
   const sense=x<0?1:-1;
   if(!phase){
    limb([pos(0,-.14,0),pos(.06,2,.04),pos(.58,4.5,-.31),pos(1.5,6.3,-1),pos(.98,8.7,-1.3)],.63*scale);
   }else{
    for(let n=0;n<9;n++){
     const a=n*.698,k=Math.cos(a)*.55,l=Math.sin(a)*.55;
     limb([pos(k*3,.16,l*3),pos(k*1.34,1.3,l*1.5),pos(k+.18,3,l),pos(.64+k*.6,4.5,l*.5-.3),pos(1.04,5.8,-.78)],(.27+rand()*.15)*scale,.78);
    }
    for(let n=0;n<13;n++){
     const a=(n-6)*.212,r=2.7+rand()*4.1,dx=Math.cos(a)*sense,dz=Math.sin(a);
     limb([pos(0,1.58,0),pos(dx*.85,.57,dz),pos(dx*2,.18,dz*2),pos(dx*r*.76,.102,dz*r*.76+.52),pos(dx*r,.025,dz*r)],.22*scale);
    }
   }
   const n=phase?8:7;
   for(let i=0;i<n;i++){
    const a=i*6.28/n+phase*.29,r=phase?7+rand()*4.1:3.4+rand()*2.35,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
    const y=5.95+rand()*2.15, base=pos(.54,4.5,-.32),fork=pos(dx*.44+.72,y-.49,dz*.47-.7),end=pos(dx+.64,y+.9+rand()*1.75,dz-.41);
    limb([base,fork,pos(dx*.81+.67,y+.09,dz*.78-.54),end],.285*scale);
    if(phase)anchors.push([fork.x,fork.y,fork.z]);
    for(const s of [-1,1]){
     const tip=end.clone().add(new T.Vector3(s*1.9*Math.sin(a)*scale,rand()*1.4-.85,-s*2.07*Math.cos(a)*scale));
     limb([fork,tip.clone().lerp(fork,.47).add(new T.Vector3(0,-.45,0)),tip],.14*scale);
     crowns.push([phase,tip.x,tip.y,tip.z,scale]);
    }
    crowns.push([phase,end.x,end.y,end.z,scale]);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.setIndex(tri);geo.computeVertexNormals();
  const bark=new T.MeshStandardMaterial({color:0x655b49,vertexColors:true,side:T.DoubleSide,roughness:.96});
  const q=new T.Mesh(geo,bark);q.receiveShadow=q.castShadow=true;q.name='Gate 1 / rain tree wood';root.add(q);
 }
 return {crowns,anchors};
}
