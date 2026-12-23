// Match the street model's TTSS sweep, 3.64 m entrance and five upper
// window ribbons. Scale the whole facade as one piece in the editor.
export function ttssFacade(part,pos,face,h){
 const scale=h/17.46;
 const section=(x,y,z,w,k,d,color)=>part(x,y*scale,z,w,k*scale,d,color);
 section(0,7.25,-1.6,19.76,19.5,10.2,'#e6e2d5');
 section(0,17.12,-1.6,20.4,.39,10.7,'#566267');
 section(-2,17.56,-2.3,10,.65,4,'#b4b4a6');
 section(9.13,8.5,3.87,2.35,17.15,4.06,'#405762');
 section(-9.62,8.5,2.7,1.24,17.15,5.7,'#435564');
 section(7.54,8.65,5.94,.64,17.44,1.63,'#e27236');
 section(0,1.42,4.77,13.67,4.6,3.2,'#325363');
 for(let i=0;i<7;i++)section(0,i*.141,8.57-i*.25,9.2,.26,.32,'#b7b7b4');
 const r=22.85;
 const point=(u,y,off=0)=>pos((r+off)*Math.sin(u/r),y*scale,6.63-r+(r+off)*Math.cos(u/r));
 for(let i=0;i<20;i++){
  const a=-9.3+17.05*i/20,b=a+17.05/20;
  function ribbon(y,top,color,offset=0){
   face(point(a,y,offset),point(b,y,offset),point(b,top,offset),point(a,top,offset),color);
  }
  ribbon(3.34,16.38,'#f4f0e7');
  for(let j=0;j<5;j++){
   const y=3.64+j*2.44;
   ribbon(y+.47,y+1.97,(i+j)%5?'#4a6a73':'#557787',.065);
   ribbon(y+1.22,y+1.32,'#333e47',.11);
   face(point(a,y+.46,.13),point(a+.071,y+.46,.13),point(a+.071,y+1.99,.13),point(a,y+1.99,.13),'#bcc6ca');
  }
  ribbon(16.36,17.31,'#3b4b53',.02);
  for(const y of [3.36,17.31])face(point(a,y,.07),point(b,y,.07),pos(r*Math.sin(b/r),y*scale,3.1),pos(r*Math.sin(a/r),y*scale,3.1),'#667279');
 }
 for(let i=0;i<5;i++){
  section(0,4.78+i*2.44,-6.79,14.8,1.27,.22,'#517584');
  section(9.96,4.78+i*2.44,-1.69,.15,1.38,7.6,'#547586');
 }
}
export function libraryEntrance(part,w,h){
 const s=h/10.02;
 part(w/2+2.48,4.08*s,0,4.8,.79*s,11.9,'#eadfc1');
 part(w/2+4.9,4.08*s,0,.12,.24*s,7.11,'#2369a0');
 for(const side of [-1,1]){
  part(w/2+4.45,1.85*s,side*4.15,.6,4.1*s,.61,'#ebdabb');
  part(w/2+.15,2.02*s,side*1.48,.31,3.34*s,2.7,'#355666');
 }
 for(let i=0;i<5;i++)part(w/2+6.13-i*.28,i*.1*s,0,.35,.14*s,8.3,'#cabfae');
}
