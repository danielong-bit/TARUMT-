import {AF,CT,DR,PT} from "./kit.mjs";
function traces(k){
 const {piece,bar,box,rand}=k;k.set(AF);
 for(const [x,z,h] of [[-46.25,4.71,3.05],[-46.21,-2.62,3.18],[-48.683,16.8,2.424],[-54.35,18.42,3.085],[-56.49,9.53,3.143],[-51.59,4.96,3.04],[-40.994,4.02,3.86]])
  for(let st=0;st<(k.lite?3:6);st++){const u=x+(rand()-.5)*.544,v=z+(rand()-.5)*.185,n=3+Math.floor(rand()*9);let pr=[u,h,v];for(let i=1;i<=n;i++){const px=u+.068*Math.sin(st+i*.71),py=h-i*.165,pz=v+.048*Math.cos(.56*i),b=[px,py,pz],s=i%2?1:-1;bar(pr,b,.012,0x615941,PT);pr=b;piece("leaf",px+s*.062,py,pz,.191,.056,.103,i%3?0x5f7443:0x6a8544,PT,s*.69,.953,-s*.63);}}
 for(const [x,z,s] of [[-43.41,14.16,.82],[-54.15,6.24,.71],[-49.77,-2.64,.61],[-45.19,-9.3,.695],[-55.31,17.41,.601]]){
  for(let i=0;i<11;i++)piece("leaf",x+(rand()-.5)*1.75*s,.011+i*11e-5,z+(rand()-.5)*1.14*s,.091+.149*rand(),.019,.078,rand()>.4?0x977337:0x605a2f,PT,rand()*Math.PI);
  for(let i=0;i<(k.lite?3:6);i++)piece(DR,x+(rand()-.5)*1.19*s,28e-4+i*27e-5,z+(rand()-.5)*.74*s,(.77+rand())*s,41e-4,(.45+rand()*.51)*s,0x82908a,"rain",rand()*.186);
 }
 for(const z of [-12.36,1.28,13.81])box(-53.42,.073,z,.407,.137,.409,0x737157,CT);
}
export{traces};
