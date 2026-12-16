import {sportKit} from './sports-kit.mjs';

// Game interpretation of the two July map symbols. Single example net, not
// a claim that the Arena offers only one court or that we know all four bays.
export function installArenaEastCourts(T,a,map){
 const [u,v]=map(841,662),[x,z]=map(882,664);
 const K=sportKit(T,a.scene,'Arena east · courts'),{box,quad,beam,sign,root}=K;
 const anchor=[46.91,12.84];root.userData.gradeAnchor=anchor;
 const stop=(x,z,w,d,maxY)=>a.block(x,z,w,d,0,{minY:.02,maxY,gradeAnchor:anchor});
 const steel=0x637980,cream=0xe2e1d5,red=0xb64032,white=0xfff5dc;
 const paint=K.map('acrylic',(g,W,H)=>{
   g.scale(W/28,H/24);g.lineWidth=.073;g.strokeStyle='#faf9e7';
   // One diagrammatic example, not the Arena L6 floor plan. Blue/navy
   // finish from The Edge Malaysia, 30 Nov 2026, CC94. Keep the paths.
   g.fillStyle='#3869a2';g.fillRect(0,0,13,24);
   g.fillStyle='#437db8';g.fillRect(1.43,2.03,9.14,19.94);
   g.fillStyle='#213e6a';g.fillRect(1.43,8.82,9.14,6.36);
   g.strokeRect(1.43,2.03,9.14,19.94);g.strokeRect(1.43,8.82,9.14,6.36);
   g.beginPath();g.moveTo(6,2.03);g.lineTo(6,8.82);g.moveTo(6,15.18);g.lineTo(6,21.97);g.stroke();
   // Futsal palette and goal markings from the university's July event.
   g.fillStyle='#397eb0';g.fillRect(13,0,15,24);g.translate(21,12);
   g.fillStyle='#ddad49';
   for(const s of [-1,1]){
     g.save();g.scale(1,s);g.beginPath();g.arc(0,10.1,3.67,Math.PI,Math.PI*2);g.fill();g.stroke();g.restore();
   }
   g.strokeRect(-6.1,-10.1,12.2,20.2);
   g.beginPath();g.arc(0,0,1.63,0,Math.PI*2);g.moveTo(-6.1,0);g.lineTo(6.1,0);g.stroke();
 },a.lite?560:896,a.lite?480:768);
 // One shared curb removes the old 0.36-wide coplanar strip.
 box(46.91,-.011,12.67,28.24,.092,25.48,0xb8b7aa);
 const plate=(x,z,w,d,offset,tint)=>{
   quad([x-w/2,.049,z+d/2],[x+w/2,.049,z+d/2],[x+w/2,.049,z-d/2],[x-w/2,.049,z-d/2],
     paint.map?0xffffff:tint,paint,[offset/28,0,(offset+w)/28,0,(offset+w)/28,1,offset/28,1]);
 };
 plate(u,v,12,24,0,0x4b8f83);plate(x,z,14,23,14,0x397eb0);
 const net=K.map('sports net',(g,W,H)=>{
   g.fillStyle='#304648';for(let i=0;i<16;i++){g.fillRect(i*4,0,1,W);g.fillRect(0,i*4,H,1);}
 },64,64,{alphaTest:.25});
 function screen(cx,cz,dx,dz,h,repeat,tint=0xffffff){
   quad([cx-dx,.065,cz-dz],[cx+dx,.065,cz+dz],[cx+dx,h,cz+dz],[cx-dx,h,cz-dz],tint,net,[0,0,repeat,0,repeat,1,0,1]);
 }
 screen(u,v,5.04,0,1.17,9,0x7182a0);box(u,1.18,v,10.08,.041,.039,white);
 for(const s of [-1,1])box(u+s*5.04,.658,v,.097,1.228,.097,steel);
 stop(u,v,10.19,.104,1.28);
 sign(u, .713,v+.045,2.45,.385,0,'PICKLEBALL','',{bare:true,bg:'#245656'});
 // Schematic open-sided shelter with high ventilating bands. All four
 // ground approaches and the through route between the courts stay open.
 box(x,5.586,z,14.47,.189,23.48,cream);
 box(x,5.723,z,14.58,.11,23.56,0xe8eced);
 for(const s of [-1,1]){
   const side=x+s*6.78;
   for(let j=-2;j<=2;j++){
     const p=z+j*5.58;
     box(side,2.776,p,.23,5.476,.234,cream);
     box(side,.278,p,.315,.457,.315,0x90988e);stop(side,p,.315,.315,5.533);
     beam([side,4.63,p],[side-s*1.03,5.326,p],.107,steel);
     if(s===1)box(x,5.349,p,13.65,.293,.135,steel);
   }
   const end=z+s*11.324;
   for(let j=0;j<9;j++)box(x,2.63+j*.301,end,13.89,.204,.153,0x748489,0,0,.28);
   box(x,5.354,end,14.27,.287,.224,cream);
   for(const y of [2.51,5.352])box(side,y,z,.137,.124,22.786,steel);
   if(!a.lite)for(let i=0;i<8;i++)box(side,2.819+i*.315,z,.098,.182,22.694,0xaab9b6);
   // Two red-and-white goals instead of the erroneous centre net.
   const mouth=z+s*10.1*23/24,back=mouth+s*.844;
   for(const q of [-1,1]){
     const px=x+q*1.527;
     for(let i=0;i<6;i++)box(px,.204+i*.308,mouth,.091,.308,.091,i%2?white:red);
     beam([px,1.884,mouth],[px,1.73,back],.071,white);
     box(px,.889,back,.055,1.693,.055,white);
     screen(px,(mouth+back)/2,0,.422,1.719,1);
   }
   for(let i=0;i<9;i++)box(x+(i-4)*.35,1.923,mouth,.35,.093,.093,i%2?white:red);
   box(x,1.729,back,3.099,.065,.07,white);screen(x,back,1.527,0,1.722,3);
   stop(x,(mouth+back)/2,3.15,.942,1.975);
 }
 sign(x,3.414,z+11.47,5.85,.539,0,'FUTSAL / NETBALL','',{bare:true,bg:'#284b5b'});
 return K.end();
}
