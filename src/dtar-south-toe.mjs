import {dtarSouthToe} from './dtar-south-toe-grade.mjs';
import {roadWriter} from './campus-packs/campus-road-geometry.mjs';
const {west,east,foot,end,cap}=dtarSouthToe;
// Install after legacy grading. Every visible pavement cap is registered with
// the same Float32 triangles used by the real walking bed. No collider is
// added: a normal walking approach should be permeable in both directions.
export function installDtarSouthToe(T,a,grade){
 const g=new T.Group();g.name='DTAR south / fitted stair approach';a.scene.add(g);
 const writer=roadWriter(T,{scene:g,lite:a.lite},{cell:32});
 const nx=Math.ceil((east-west)/.13),nz=Math.ceil((end-foot)/.12),point=(x,z,h=cap)=>[x,grade(x,z)+h,z];
 function edge(A,B){const [x,,z]=A,[u,,v]=B;writer.face([A,B,point(u,v,-.075),point(x,z,-.075)],0xa69b88,0);}
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const l=west+(east-west)*i/nx,r=west+(east-west)*(i+1)/nx,n=foot+(end-foot)*j/nz,s=foot+(end-foot)*(j+1)/nz;
  const top=[point(l,n),point(l,s),point(r,s),point(r,n)];
  writer.face(top,0xcac2b4,0);a.pavement?.authoredFace(top,cap);
  if(i===0)edge(top[1],top[0]);if(i===nx-1)edge(top[3],top[2]);
  if(j===nz-1)edge(top[2],top[1]);
 }
 writer.finish();return g;
}
