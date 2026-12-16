import {roadWriter} from './campus-packs/campus-road-geometry.mjs';

// Opposite sheltered verge only. The vehicle lane remains open to the sky;
// these details do not create a bridge or alter either building's datum.
export function installYumRimbaCrossing(T,a,grade){
 const area=new T.Group();area.name='Block C · westbound crossing refuge';a.scene.add(area);
 const w=roadWriter(T,{scene:area,lite:a.lite},{cell:64});
 const x=-74.19,lo=-.27,hi=3.20,W=1.33,y=grade(x,1.35);
 const col=[0xb5ab9a,0xa7a094,0xb3a99a,0xada699];
 for(let j=0;j<13;j++){
  const z=lo+j*(hi-lo)/13,v=lo+(j+1)*(hi-lo)/13-.007;
  for(let i=0;i<4;i++){
   const u=x-W/2+i*W/4+.007,q=u+W/4-.013;
   const pts=[[u,z],[u,v],[q,v],[q,z]].map(([px,pz])=>[px,grade(px,pz)+.121,pz]);
   w.face(pts,col[(j*7+i)%col.length]);
  }
 }
 const roof=new T.MeshStandardMaterial({color:0x85503d,roughness:.71,metalness:.23});
 const ochre=new T.MeshStandardMaterial({color:0xa0503b,roughness:.68,metalness:.20});
 const galv=new T.MeshStandardMaterial({color:0xb8b8a7,roughness:.79,metalness:.17});
 const paver=new T.MeshStandardMaterial({color:0x858575,roughness:.89});
 function part(px,h,pz,sx,sy,sz,m){
  const node=new T.Mesh(new T.BoxGeometry(sx,sy,sz),m);
  node.position.set(px,h,pz);node.receiveShadow=node.castShadow=true;area.add(node);return node;
 }
 const cz=(lo+hi)/2;
 part(x,y+2.775,cz,1.68,.091,hi-lo+.11,galv);
 part(x,y+2.851,cz,1.72,.081,hi-lo+.145,roof);
 for(const side of [-1,1])part(x+side*.83,y+2.798,cz,.075,.175,hi-lo+.157,ochre);
 const ribs=new T.InstancedMesh(new T.BoxGeometry(.026,.019,hi-lo+.10),ochre,13);
 for(let i=0;i<13;i++)ribs.setMatrixAt(i,new T.Matrix4().makeTranslation(x+(i-6)*.121,y+2.90,cz));
 ribs.receiveShadow=true;area.add(ribs);ribs.computeBoundingSphere();
 for(const pz of [.54,2.85]){
  const px=x-.685,ground=grade(px,pz),top=y+2.74,h=top-ground;
  part(px,(top+ground)/2-.031,pz,.092,h+.064,.100,galv);
  part(px,ground+.10,pz,.182,.2,.182,paver);
  const bracket=part(x-.378,top-.064,pz,.62,.075,.101,galv);
  bracket.rotation.z=.23;
  a.block(px,pz,.185,.185);
 }
 return w.finish();
}
