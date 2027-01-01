import {BufferGeometry,Color,Float32BufferAttribute,Mesh,Vector3} from 'three';

// Cross sections in millimetres follow the bend of each digit. One indexed
// mesh per pose, baked at startup. The wrist drives the whole mesh at runtime.
function shape(side,pose,N){
 const positions=[],colors=[],indices=[];
 const skin=0xcf895c,pad=0xd89064,nail=0xe6ad89;
 const axisX=[1,0,0],axisY=[0,1,0],axisZ=[0,0,1];
 function loft(guide,rows,tint=skin){
  const color=new Color(tint),along=new Vector3(),u=new Vector3(),v=new Vector3();
  const base=positions.length/3;
  function face(a,b,c){indices.push(a,side>0?b:c,side>0?c:b);}
  for(let j=0;j<rows.length;j++){
   const [x,y,z,w,h,shade=1]=rows[j];
   const prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)];
   along.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
   u.fromArray(guide);u.addScaledVector(along,-u.dot(along)).normalize();
   v.crossVectors(along,u);
   const ring=base+j*N;
   for(let i=0;i<N;i++){
    const angle=i*2*Math.PI/N;
    const a=w*Math.cos(angle),b=h*Math.sin(angle);
    positions.push(side*(x+a*u.x+b*v.x)*.001,(y+a*u.y+b*v.y)*.001,(z+a*u.z+b*v.z)*.001);
    colors.push(color.r*shade,color.g*shade,color.b*shade);
    if(j){
     const p=ring+i,q=ring+(i+1)%N;
     face(p-N,q-N,p);face(q-N,q,p);
    }
   }
  }
  const end=base+(rows.length-1)*N;
  for(let i=1;i<N-1;i++){face(base,base+i+1,base+i);face(end,end+i,end+i+1);}
 }
 function runner(){
  // Relaxed half fist, index above pinky. Curl toward the palm, not into the lens.
  loft(axisY,[[0,-3,22,30,28],[0,0,3,34,28],[1,2,-24,39,27],
   [2,4,-48,43,25],[2,6,-68,44,22],[1,7,-81,39,18],[0,7,-87,31,12]]);
  for(let i=0;i<4;i++){
   const y=37-i*20,z=-76+[0,-4,1,12][i],w=[11,11,10,9][i];
   loft(axisY,[[9,y-3,z+21,w+2,13],[8,y,z+1,w,13],[7,y,z-12,w,11],
    [-5,y,z-26,w-1,10],[-11,y,z-28,w,10,.92],[-18,y,z-23,w-1,10],
    [-27,y,z-12,w-1,9],[-31,y,z-4,w-2,8,.9],[-29,y,z+8,w-3,7],[-26,y,z+12,4,4]],pad);
  }
  loft(axisX,[[-5,9,-15,11,8],[-14,17,-23,16,15],[-17,26,-32,17,17],[-19,35,-40,15,15],
   [-21,42,-49,13,13],[-22,44,-55,12,12,.9],[-23,45,-68,11,11],[-23,44,-78,10,9],[-22,41,-83,6,5]],pad);
  loft(axisX,[[-23,55.6,-62,4,1],[-23,56,-66,6.7,1.2],[-23,54,-75,6,1.2],[-23,52.8,-77,4,.8]],nail);
 }
 function handset(){
  // The front glass is at +8 mm. Keep the four finger roots behind it.
  loft(axisX,[[72,-130,46,24,20],[65,-118,31,31,24],[62,-100,9,30,20],[62,-85,-14,23,15],
   [39,-69,-28,32,14],[24,-54,-29,43,17],[16,-29,-29,45,17],[13,-8,-27,40,16],[10,10,-26,33,14],[8,22,-24,26,9]]);
  for(let i=0;i<4;i++){
   const y=19-i*26,w=[10,10.4,9.8,8.5][i],x=[-54,-55,-54,-49][i];
   loft(axisY,[[19,y-18,-26,14,13],[-9,y-8,-27,w+2,12],[-31,y-3,-25,w,11],
    [x+10,y,-21,w,10],[x+1,y,-14,w-1,9,.95],[x,y,-5,w-1,8],
    [x+1,y-1,4,w-2,7],[x+4,y-2,8,w-3,5],[x+5,y-3,9,3,3]],pad);
  }
  loft(axisZ,[[61,-94,0,9,9],[67,-81,2,18,16],[69,-63,5,18,16],[68,-49,8,16,14],
   [63,-36,12,13,12],[59,-26,14,12,12,.85],[53,-16,17,11,11],[47,-8,18,10,10],[44,-4,17,6,6]],pad);
  loft(axisZ,[[56,-20,27,1,4],[53,-16,28,1,6],[48,-9,27,1,6],[46,-7,26,1,4]],nail);
 }
 function relaxed(closed){
  loft(axisX,[[0,-19,3,35,26],[0,6,0,40,26],[1,37,-6,44,21],[1,58,-10,40,16]]);
  for(let i=0;i<4;i++){
   const x=(i-1.5)*20,w=10-i*.5,len=[24,28,23,14][i];
   loft(axisX,[[x,37,-6,w+2,11],[x,56,-10,w,11],
    [x,57+len,-18,w,10,.95],[x,62+len,-28,w-1,9],
    [x,closed?62+len:74+len,-44,w-1,8],[x,closed?55+len:80+len,-55,w-2,7],
    [x,closed?42+len:83+len,-59,w-3,6],[x,closed?37+len:86+len,-58,4,4]]);
  }
  loft(axisZ,[[-19,0,7,15,16],[-33,24,9,15,14],[-43,42,5,13,12],
   [-49,57,4,11,11,.92],[-50,70,2,10,9],[-48,76,1,6,6]],pad);
 }
 if(pose==='run')runner();
 else if(pose==='phone')handset();
 else relaxed(pose==='grip');
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(positions,3));
 g.setAttribute('color',new Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();
 return g;
}

export function handModel(surface,side,pose){
 return new Mesh(shape(side,pose,10),surface);
}

// Forearm batches use the lower-detail pose, with their own vertex skin tone.
const templates=new Map();
export function crowdPalm(side){
 if(!templates.has(side)){
  const g=shape(side,'open',6);
  g.rotateZ(Math.PI).rotateY(side*.87);
  g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  templates.set(side,g);
 }
 return templates.get(side).clone();
}
