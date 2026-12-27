import {AF,CN,DR,LM,MT,PI,PL,PR,PT,SH,SL,boxes,pieces} from "./kit.mjs";
import {anchor,tile} from "./placement.mjs";
const bk=0x1d2024,lam=[0xf07134,0xffd32c,0x8aca30,0x2cb7bf],shl=[0x1544a8,0x1b4fb8,0x12388c,0x2058c4,0x17409b,0x0f327a,0x183d98,0x194eb1,0x2c2425,0x362e32,0x201e23,0xd4d5d0];
function chair(k,x,z,sg,yaw,col){
 const a=yaw+(sg<0?PI:0),c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],[xb,zb]=at(0,.152);
 pieces(k,[["round",x,.438,z,.427,.057,.395,col,PL,a],["back",xb,.621,zb,.489,.412,.119,col,PL,a]]);
 for(const sd of [-1,1])for(const d of [-1,1]){const [xp,zp]=at(sd*.164,d*.145);k.box(xp,.211,zp,.038,.419,.035,col,PL,a,-d*.08,sd*.085);}k.counts.chairs++;
}
function table(k,l,r,z,col,n=2){
 const x=(l+r)/2,w=r-l;k.piece("round",x,.755,z,w-8e-3,.045,.74,col,PL);k.box(x,.141,z,w-.2,.043,.031,bk,MT);
 for(const s of [-1,1]){const xi=x+s*(w/2-.122);boxes(k,[[x,.695,z+s*.238,w-.218,.068,.033,bk],[xi,.13,z,.041,.038,.493,bk],[xi,.36,z-.24,.041,.724,.041,bk],[xi,.36,z+.24,.041,.724,.041,bk]],MT);if(!k.lite)k.box(xi,.682,z,.043,.071,.489,bk,MT);}
 for(let i=0;i<n;i++)for(const sg of [-1,1]){const hd=(k.rand()-.5)*.21,off=.543+.061*k.rand(),ch=Math.floor(k.rand()*12);chair(k,l+(i+.5)*w/n+(k.rand()-.5)*.048,z+sg*off,sg,hd,shl[ch]);}
 k.counts.tables++;
}
function dining(k){
 const {box,piece,fan,counts}=k,tops=[];k.set(SL);
 [-16.84,-14.6,-12.36,-10.12,-7.66,-5.44,-3.2,-.96,1.28,3.52,9.29,11.55,13.81,16.07].forEach((z,i)=>{
  const sp=[],col=lam[Math.floor(i/2)%4];
  if(i<4)sp.push([-54.86,-53.65,1,2,16]);if(i>=4&&i%2===1)sp.push([-54.54,-53.27,1]);if(!k.a.highRelief||i!==5)sp.push([-53.15,-50.7,2]);
  if(i<3)sp.push([-48.82,-46.99,1,3]);if(i>=4&&i<10&&(!k.a.highRelief||i>8))sp.push([-48.82,-46.42,2]);
  for(const [a,b,n=1,ch=2,ret=0] of sp){
   for(let j=0;j<n;j++){const l=a+(b-a)*j/n,r=a+(b-a)*(j+1)/n;table(k,l,r,z,col,ch);tops.push({left:l,right:r,z});}
   for(let j=0;j<ret;j++)k.rand();k.solid((a+b)/2,z,b-a+.015,1.606,0,{sightMaxY:tile+.86,gradeAnchor:anchor});k.contact((a+b)/2,z,b-a+.62,2.15);
  }
 });
 for(const z of [-18.3,-14.1,-9.9,-5.7,-1.5,2.7,9.9,13.5,17.1])for(const x of z<7.75?[-55.5,-51.9,-47.7]:[-54.9,-51.3]){fan(x,3.19,z,counts.fans+1);piece(CN,x,2.968,z,.202,.123,.202,0x525355,MT);}
 for(const z of [-19.5,-16.5,-13.5,-10.5,-7.5,-4.5,-1.5,1.5,4.5,8.7,11.7,14.7,17.7])for(const x of z<-6.41?[-57.3,-54.3,-50.1,-46.5]:z<7.75?[-54.3,-50.1,-46.5]:[-55.5,-53.1,-50.1]){if(z===-19.5&&x<-53)continue;k.set(SL);piece(DR,x,3.182,z,.21,.024,.21,0x9ca3a8,MT);k.set(PR);piece(DR,x,3.166,z,.165,.016,.165,0xfffef8,LM);counts.lights++;}
 for(const z of [5.7,6.9]){k.set(SH);box(-50.4,3.165,z,1.18,.05,.23,0x7d7975,MT);k.set(PR);box(-50.4,3.135,z,1.12,.02,.18,0xfffef4,LM);}
 [[-54.26,-14.6],[-51.66,-12.36],[-51.65,-7.66],[-53.91,-5.44],[-52.65,-3.2],[-51.42,1.28],[-47.83,3.52],[-51.36,11.55],[-52.65,16.07]].forEach(([ht,z],i)=>{
  const tp=tops.find(t=>t.z===z&&ht>=t.left&&ht<=t.right&&t.right-t.left>=.68);if(!tp)return;
  const x=Math.max(tp.left+.26,Math.min(tp.right-.38,ht)),ang=.025+.044*i;k.set(PR);
  pieces(k,[["round",x,.794,z,.461,.031,.305,i%2?0xa74428:0x778a70,PL,ang],[DR,x-.025,.823,z,.225,.032,.225,0xe5e4d9,PL],[CN,x-.028,.854,z,.175,.044,.185,i%2?0xf9efdc:0xc77b27,PL],[CN,x+.294,.862,z-.058,.072,.171,.072,i%2?0xd3c49f:0xc4d4d4,PL,0,PI],[DR,x+.294,.954,z-.058,.075,.015,.075,0xfaf4e9,PL]]);
  boxes(k,[[x+.139,.831,z,.014,.014,.197,0xa4acaa,MT,ang+.12],[x+.298,.994,z-.055,7e-3,.092,8e-3,0x699785,PL,0,.14]]);
  for(let j=0;j<3;j++)piece(DR,x+.025-j*.041,.882,z+Math.sin(j)*.026,.048,.026,.048,[0xb64822,0x638544,0xe7ba41][j]);
  k.set(AF);if(i%3===0)piece("round",x,.795,z,.461,.032,.305,0x864e38,PL,ang-.34);
  for(let j=0;j<3;j++)piece("leaf",x+.09*j,.786+j*2e-3,z+Math.sin(j)*.086,.145,.018,.071,0x88703e,PT,ang+j*.73);
 });
}
export{dining};
