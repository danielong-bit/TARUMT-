import {L,P,R,sides,tau} from "./bay-kit.mjs";
function chair(k,x,y,z,yaw,style="stack",hue="#1772b1"){
 const wide=style==="banquet";
 k.repeated("Seat "+style+" "+hue,({box,face})=>{
  const leg=wide?"#a89c85":"#454444",top=wide?.96:.86,path=[[.45,.165,-.175],[.59,.204,-.207],[top-.055,.218,-.252],[top-.015,.18,-.258],[top,.116,-.261]];
  const sd=(i,d)=>[path[i][2]+d,path[i][0],path[i][1]],neg=([a,b,c])=>[a,b,-c];
  for(let i=0;i<4;i++){
   const p=sd(i,.012),q=sd(i+1,.012),u=sd(i,-.018),v=sd(i+1,-.018);
   face([neg(p),neg(q),q,p],hue,P,"scene",[.78,.99,.99,.78]);face([u,v,neg(v),neg(u)],hue,P,"scene",[.68,.86,.86,.68]);
   face([p,q,v,u],hue,P,"scene",.74);face([neg(u),neg(v),neg(q),neg(p)],hue,P,"scene",.84);
  }
  const p=sd(4,.012),q=sd(4,-.018);face([neg(p),neg(q),q,p],hue);box(.016,.455,0,.426,wide?.065:.045,.416,hue);
  if(wide&&!k.lite){
   for(const s of sides){const b=sd(1,-.019),t=sd(3,-.018),rm=[b,t,[t[0]-6e-3,t[1],t[2]-.014],[b[0]-6e-3,b[1],b[2]-.014]];face(s===1?rm:rm.map(neg).reverse(),"#b69d7b",P,"scene",[.76,1.1,.95,.54]);}
   const a=sd(3,-.019),b=sd(4,-.018);face([a,b,neg(b),neg(a)],"#ac756c",P,"scene",[.6,.76,.83,.62]);
  }
  for(const sx of sides)for(const sz of sides){const b=(t,i)=>[sx*(.165+.037*t)+Math.sin(i*tau/3)*.014,.437-.432*t,sz*(.168+.016*t)+Math.cos(i*tau/3)*.014];for(let i=0;i<3;i++)face([b(1,i),b(1,i+1),b(0,i+1),b(0,i)],leg);}
  if(style==="lecture"){box(.02,.594,-.214,.028,.32,.035,"#24242a");box(.112,.752,-.139,.341,.036,.266,"#36373c");}
 },x,y,z,yaw);
}
function ceilingLamp(k,x,y,z,w=1.2,d=.56){
 k.box(x,y,z,w,.066,d,"#c6c5bc");k.plane("D",x,y-.034,z,w-.055,d-.055,"#737971");k.plane("D",x,y-.036,z,w-.058,d-.058,"#f9fcff",L,R);
 if(!k.lite)for(const s of [-.33,-.166,0,.166,.33])k.plane("D",x+s*w,y-.041,z,.011,d-.04,"#adb6af");
}
function ceilingFan(k,x,y,z,r=.69){
 k.ring(x,y-.14,z,.025,.28,"#a1a098",P,6);k.ring(x,y-.28,z,.107,.118,"#f0ead8",P,9,.14);
 for(let i=0;i<3;i++){const a=i*tau/3,c=Math.cos(a),s=Math.sin(a),e=(u,v,h)=>[x+u*c-v*s,y-.277+h,z+s*u+c*v],pts=[e(.09,-.041,0),e(.09,.041,.018),e(r,.076,.037),e(r,-.076,-.015)];k.face(pts,"#bdbeb2");k.face(pts.reverse(),"#e0dcd0");}
}
function aircon(k,x,y,z,n=1,s=.8){
 k.box(x,y,z,s,s*.68,s*.37,"#dbd8cc");const t=z+n*s*.189,sd=n===1?"S":"N";k.plane(sd,x-.12*s,y,t,.67*s,.56*s,"#4f5150");
 for(let i=0;i<7;i++)k.plane(sd,x-.12*s,y+(i-3)*.077*s,t+n*4e-3,.67*s,.017*s,"#b7b4a9");
 k.plane(sd,x+.33*s,y+.15*s,t,.16*s,.056*s,"#6c92a3");for(const d of sides)k.box(x+d*s*.35,y-s*.38,z,.054,.07,s*.48,"#797c76");
}
function grove(k,x,y,z,r=.5,era="scene",tall=1){
 const cols=["#52682e","#8c9a42","#5b7e39","#628448","#6b8446"],n=k.lite?7:13;
 for(let i=0;i<n;i++){
  const th=tau*i/n+k.rand()*.52,l=r*(.68+k.rand()*.48),h=r*tall*(.62+k.rand()*.5),lb=(a,b,v)=>[x+Math.sin(th)*a*l+Math.cos(th)*b*l,y+h*v,z+Math.cos(th)*a*l-Math.sin(th)*b*l];
  const c=cols[i%5],b=lb(.02,0,0),p=lb(.58,-.156,.83),q=lb(.58,.166,.82),m=lb(.54,0,.94),e=lb(1,.01,.71);
  for(const [tri,sh] of [[[b,p,m],[.29,.83,1]],[[b,m,q],[.3,1,.71]],[[m,p,e],[1,.83,.76]],[[m,e,q],[.99,.88,.67]]])k.face(tri,c,"leaf",era,sh);
 }
}
function vine(k,x,y,z,len=2.1,dir="N"){
 const sx=+(dir==="S"||dir==="N"),sz=1-sx,sg=dir==="N"||dir==="W"?-1:1,smp=(s,d,v)=>[x+sx*d+sg*sz*v,y-s,z+sz*d+sg*sx*v],st=Math.ceil(len/(k.lite?.21:.14));
 let p=smp(0,0,.011);
 for(let i=1;i<=st;i++){
  const s=len*i/st,u=.07*Math.sin(i*.63)+s*.022,q=smp(s,u,.049+Math.cos(i*.82)*.03),c=["#60783e","#6f8a4b","#8b9c58","#415b38"][i%4],e=i%2?-1:1,r=.068+k.rand()*.114;
  k.face([p,q,[q[0]+sx*.017,q[1],q[2]+sz*.017],[p[0]+sx*.018,p[1],p[2]+sz*.018]],"#535526","leaf","after");
  const a=smp(s+.025,u+.66*e*r,r*.55),b=smp(s+.87*r,u+.41*e*r,r),t=smp(s+1.43*r,u+1.17*e*r,r*.79);
  k.face([q,a,t],c,"leaf","after",[.52,.87,.66]);k.face([q,t,b],c,"leaf","after",[.58,.72,1]);p=q;
 }
}
function stoneTable(k,x,z,c="#5b7963"){
 k.repeated("Terrazzo table / "+c,({ring,beam})=>{
  ring(0,.038,0,1.37,.065,"#9e9b89",P,18);ring(0,.805,0,.546,.085,"#dcd8c5",P,18);ring(0,.404,0,.109,.708,c,P,7,.149);
  for(let i=0;i<6;i++){const dx=Math.cos(i*tau/6),dz=Math.sin(i*tau/6);ring(dx*.915,.496,dz*.915,.188,.068,"#d7d2c0",P,10);for(const s of sides)beam([dx*.915+dz*s*.09,.065,dz*.915-dx*s*.09],[dx*.915+dz*s*.055,.463,dz*.915-dx*s*.055],.064,c);}
 },x,.021,z,k.rand()*.52);k.block(x,z,1.96,1.96);k.contact(x,z,2.65,2.65,.097);
}
function notices(k,side,x,y,z,w=1.2,h=.82,word="STUDIO"){
 k.sign(side,x,y,z,w,h,word,"#f5eeda","#6a6551",g=>{
  g.fillStyle="#ddd6bc";g.fillRect(7,4,498,120);g.fillStyle="#514b44";g.fillRect(13,7,486,114);
  for(let i=0;i<5;i++){
   g.save();g.translate(66+i*94,66);g.rotate((i%3-1)*.053);g.fillStyle=["#eeeae2","#c2d6dc","#f1d9a8","#ebe6da","#cfc5ad"][i];g.fillRect(-36,-48,75,94);g.fillStyle=["#725047","#233445","#55694f"][i%3];g.fillRect(-31,-38,64,8);
   if(i===2){g.font="bold 15px Arial";g.fillText(word,1,-16,62);g.strokeRect(-29,0,60,35);g.strokeRect(-20,1,18,27);g.strokeRect(-6,5,17,17);}
   else for(let j=0;j<9;j++)g.fillRect(-30,-20+j*7,46+Math.sin(i+j)*12,1.6);g.restore();
  }
 });
}
function fallen(k,x,y,z,r=1,d=10){
 for(let i=0;i<(k.lite?d*.6:d);i++){
  const a=k.rand()*tau,dx=x+r*(k.rand()-.5),dz=z+r*(k.rand()-.5),l=.06+k.rand()*.15,p=(u,v,o)=>[dx+(Math.cos(a)*u+Math.sin(a)*v)*l,y+o,dz+(Math.sin(a)*u-Math.cos(a)*v)*l];
  k.face([p(-.58,0,4e-3),p(-.07,-.17,1e-3),p(.62,0,8e-3),p(.13,.22,2e-3)],i%3?"#956034":"#67412a","leaf","after");
 }
}
export{aircon,ceilingFan,ceilingLamp,chair,fallen,grove,notices,stoneTable,vine};
