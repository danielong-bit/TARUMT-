const FLOCKS=[[-41,-40,34,25],[-17,24,39,31],[-91,0,36,28],[-178,0,44,31],[-25,-88,43,28],[83,-108,44,30],[273,-26,45,33],[-91,130,39,32]];
function birdWing(T,side){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, side*.25,0,-.045,side*.48,0,.09, 0,0,0,side*.48,0,.09,side*.18,0,.18],3));g.computeVertexNormals();return g;
}
export function makeBirds(T,root,lite){
 const n=lite?6:9,count=FLOCKS.length*n,mat=new T.MeshBasicMaterial({color:'#303743',side:T.DoubleSide});
 const left=new T.InstancedMesh(birdWing(T,-1),mat,count),right=new T.InstancedMesh(birdWing(T,1),mat,count),body=new T.InstancedMesh(new T.SphereGeometry(.105,5,4),mat,count);
 for(const o of [left,right,body]){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);}
 const bArr=body.instanceMatrix.array,rArr=right.instanceMatrix.array,lArr=left.instanceMatrix.array;
 let lastTime,lastReduced;
 return {update(t,era,reduce){
  // Reduced-motion birds keep precisely the same pose and positions at t=0.
  // Re-uploading three identical instance buffers every frame is unnecessary.
  if(t===lastTime&&reduce===lastReduced)return;
  lastTime=t;lastReduced=reduce;
  let i=0;for(let f=0;f<FLOCKS.length;f++){
   const [x,z,y,r]=FLOCKS[f],a=t*.038+f*2.1;
   for(let j=0;j<n;j++,i++){
    const v=(j-(n-1)*.5),s=1+(j%3)*.09,theta=a+v*.045;
    const ct=Math.cos(theta),st=Math.sin(theta),c5=Math.cos(theta+.5)*v*.65,s5=Math.sin(theta+.5)*v*.65;
    const px=x+ct*r+c5,py=y+Math.sin(theta*1.45)*3+Math.sin(j*4)*1.8,pz=z+st*r*.7+s5;
    const yaw=Math.atan2(-st,ct*.7),cy=Math.cos(yaw),sy=Math.sin(yaw),off=i*16;
    const bsx=.72*s,bsy=.59*s,bsz=2.25*s;
    bArr[off]=cy*bsx;bArr[off+1]=0;bArr[off+2]=-sy*bsx;bArr[off+3]=0;
    bArr[off+4]=0;bArr[off+5]=bsy;bArr[off+6]=0;bArr[off+7]=0;
    bArr[off+8]=sy*bsz;bArr[off+9]=0;bArr[off+10]=cy*bsz;bArr[off+11]=0;
    bArr[off+12]=px;bArr[off+13]=py;bArr[off+14]=pz;bArr[off+15]=1;
    const flap=reduce?.12:Math.sin(t*5.1+j*.69+f)*.52*(.36+.64*Math.max(0,Math.sin(t*.48+f+j*.2)))+.05;
    const ws=s*.96,cf=Math.cos(flap)*ws,sf=Math.sin(flap)*ws;
    // R = Ry(yaw) * Rz(+-flap) * scale(ws)
    rArr[off]=cy*cf;rArr[off+1]=sf;rArr[off+2]=-sy*cf;rArr[off+3]=0;
    rArr[off+4]=-cy*sf;rArr[off+5]=cf;rArr[off+6]=sy*sf;rArr[off+7]=0;
    rArr[off+8]=sy*ws;rArr[off+9]=0;rArr[off+10]=cy*ws;rArr[off+11]=0;
    rArr[off+12]=px;rArr[off+13]=py;rArr[off+14]=pz;rArr[off+15]=1;
    lArr[off]=cy*cf;lArr[off+1]=-sf;lArr[off+2]=-sy*cf;lArr[off+3]=0;
    lArr[off+4]=cy*sf;lArr[off+5]=cf;lArr[off+6]=-sy*sf;lArr[off+7]=0;
    lArr[off+8]=sy*ws;lArr[off+9]=0;lArr[off+10]=cy*ws;lArr[off+11]=0;
    lArr[off+12]=px;lArr[off+13]=py;lArr[off+14]=pz;lArr[off+15]=1;
   }
  }
  left.instanceMatrix.needsUpdate=right.instanceMatrix.needsUpdate=body.instanceMatrix.needsUpdate=true;
 },count,dispose(){for(const o of [left,right,body])o.geometry.dispose();mat.dispose();}};
}
