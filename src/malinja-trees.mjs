// Layered, bent sprays on forked branches. Keep a single alpha-tested
// species texture and a shared opaque wood mesh per row of street trees.
export function rainTreeRow(T,root,api,grade){
 const bark=new T.CylinderGeometry(.69,1,1,7,1,true);
 const spray=new T.PlaneGeometry(1,1,3,2),p=spray.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,.2*p.getX(i)**2-.36*p.getY(i)**2);
 spray.computeVertexNormals();
 const map=api.vergeTexture??null;
 if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;}
 const wood=[],leaves=[],tmp=new T.Object3D(),up=new T.Vector3(0,1,0);
 const span=(A,B,r)=>{
  const delta=B.clone().sub(A);
  tmp.position.copy(A).lerp(B,.5);tmp.scale.set(r,delta.length(),r);
  tmp.quaternion.setFromUnitVectors(up,delta.normalize());tmp.updateMatrix();
  wood.push([tmp.matrix.clone(),0x595045]);
 };
 function tree(x,z,h,i){
  const y=grade(x,z),a=i*1.827,foot=new T.Vector3(x,y-.11,z);
  const trunk=new T.Vector3(x+.21*Math.sin(a),y+h*.5,z+.19*Math.cos(a));
  span(foot,trunk,h*.042);
  for(let j=0;j<5;j++){
   const t=a+j*2.399,r=(j===4?.065:.24+.037*(j%3))*h;
   const fork=new T.Vector3(trunk.x+Math.cos(t)*r,y+h*(.79+j*.055),trunk.z+Math.sin(t)*r);
   span(trunk,fork,h*.021);
   for(let k=0;k<(api.lite?2:3);k++){
    const v=t+k*2.237,dist=h*(k===0?.014:.123);
    tmp.position.set(fork.x+Math.cos(v)*dist,fork.y+Math.sin(2.31*v)*.13*h,fork.z+Math.sin(v)*dist);
    tmp.scale.set(h*(.63+.08*(k%2)),h*(.43+.07*(k%3)),h*.6);
    tmp.rotation.set(k===0?-1.27:-.15-.9*(k%2),v,.23*Math.sin(a+k),'YXZ');
    tmp.updateMatrix();
    leaves.push([tmp.matrix.clone(),map?[0x9eb493,0xc6ca99,0xc4be8e,0x98aa89][(j+i+k)%4]:0x557447]);
   }
  }
 }
 function finish(){
  for(const [rows,geo,mat] of [[wood,bark,new T.MeshStandardMaterial({roughness:.96})],
   [leaves,spray,new T.MeshLambertMaterial({map,alphaTest:.39,side:T.DoubleSide,emissive:0x182313,emissiveIntensity:.58})]]){
   if(!rows.length)continue;
   const o=new T.InstancedMesh(geo,mat,rows.length);
   rows.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,new T.Color(c))});
   o.name='Jalan Malinja / verge planting';o.castShadow=!api.lite;o.receiveShadow=true;
   o.computeBoundingSphere();root.add(o);
  }
 }
 return {tree,finish};
}
