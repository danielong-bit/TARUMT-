// Road-facing notices identified in the February 2026 Gate 1 photograph.
// This is fresh vector/text artwork, not a crop or a baked photo.
export function drawGateNotices(c,w,h){
 const d=w/2;
 c.fillStyle='#353039';c.fillRect(0,0,d,h);
 c.fillStyle='#e5e0e4';c.fillRect(d,0,d,h);
 c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#f9f7f1';c.font='bold 38px Arial, sans-serif';
 c.fillText('PARK AT YOUR',d*.5,h*.36,d*.92);
 c.fillText('OWN RISK',d*.5,h*.64,d*.92);
 c.fillStyle='#3b343c';c.font='bold 17px Arial, sans-serif';
 ['THIS IS A SMOKE FREE CAMPUS','SMOKING AND VAPING','ARE PROHIBITED'].forEach((line,i)=>c.fillText(line,d*1.5,h*(.15+i*.146),d*.94));
 for(const [i,x] of [d*1.395,d*1.605].entries()){
  const y=h*.74,r=h*.137;
  c.strokeStyle='#50474b';c.lineWidth=3.5;
  c.beginPath();c.moveTo(x-r*.60,y+r*.12);c.lineTo(x+r*.52,y+r*.12);c.stroke();
  if(i){c.strokeRect(x-r*.37,y+r*.09,r*.74,r*.43);}
  else{c.beginPath();c.moveTo(x+r*.26,y+r*.12);c.lineTo(x+r*.26,y+r*.36);c.stroke();}
  c.strokeStyle='#a93744';c.lineWidth=5;
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
  c.beginPath();c.moveTo(x-r*.70,y-r*.70);c.lineTo(x+r*.70,y+r*.70);c.stroke();
 }
}

export function buildGateNotices(T,texture,blender=false){
 const geometry=new T.BufferGeometry(),positions=[],uv=[],indices=[];
 const y=.82,halfH=.20,n=15;
 const fallbackFront=x=>.15+1.3064*Math.sqrt(1-(x/1.55)**2)+.022;
 // The Blender rails project in front of the glazing. The two prints run
 // just in front of the rails, then return toward the curved outer glazing.
 // Keep the centre rail exposed in the gap, not across either line of type.
 const fitted=[[.039,1.303],[.54,1.288],[.626,1.187],[.835,1.066]];
 const printZ=x=>{
  if(!blender)return fallbackFront(x);
  const q=Math.abs(x),k=fitted.findIndex(([u])=>u>=q-1e-8);
  if(k<=0)return fitted[k===0?0:fitted.length-1][1];
  const [a,z]=fitted[k-1],[b,Z]=fitted[k];return z+(Z-z)*(q-a)/(b-a);
 };
 for(const side of [-1,1]){
  const start=positions.length/3,a=side<0?-.835:.039,b=side<0?-.039:.835;
  for(let i=0;i<=n;i++){
   const f=i/n,x=a+(b-a)*f;
   // A narrow print on the actual booth frontage, with the centre mullion
   // left open. Depth follows the glass in each model, not the old sign Y/Z.
   const z=printZ(x);
   positions.push(x,y-halfH,z,x,y+halfH,z);
   const u=(side<0?0:.5)+.5*(.006+.988*f);
   uv.push(u,0,u,1);
   if(i){const j=start+2*i;indices.push(j-2,j,j-1,j,j+1,j-1);}
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
 geometry.computeVertexNormals();
 const finish=new T.MeshStandardMaterial({map:texture,roughness:.86,color:texture?0xffffff:0xafa8a9});
 const signs=new T.Mesh(geometry,finish);signs.name='Gate 1 / road-facing parking and smoke-free notices';
 return signs;
}
