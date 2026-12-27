import {M,S,T,mid,sides} from "./bay-kit.mjs";
const DTAR_LIFT=.6,DTAR_PORCH={front:-20.11,lowerEnd:-17.24,upperStart:-15.92,back:-12.63,half:12.935,tread:.33,upper:.126},DTAR_PLANTER={z:10.83,postOffset:1.75},P=DTAR_PORCH,zW=2*P.half;
const dtarLevels=()=>[{name:"porch-lower",from:P.front,to:P.lowerEnd,height:P.upper-.6},...Array.from({length:4},(_,i)=>({name:"porch-step-"+(i+1),from:P.lowerEnd+i*P.tread,to:P.lowerEnd+(i+1)*P.tread,height:P.upper-.6+(i+1)*.15})),{name:"porch-upper",from:P.upperStart,to:P.back,height:P.upper}];
const sideRows=[{name:"threshold",from:12.73,to:13.45,height:.135},...Array.from({length:5},(_,i)=>({name:"step-"+(i+1),from:13.45+.31*i,to:13.45+.31*(i+1),height:.135-.125*(i+1)}))];
function makeDtarSteps(k){
 const rZ=DTAR_PLANTER.z-DTAR_PLANTER.postOffset,st=P.lowerEnd-.1,en=P.upperStart+.12,rY=x=>P.upper+.43+.6*(x-st)/(en-st);
 for(const {name,from,to,height} of dtarLevels()){
  const w=to-from,x=mid(from,to);k.box(x,mid(-.69,height),0,w,height+.69,zW,"#a39c92",S);k.plane("U",x,height+2e-3,0,w,zW,"#d4ccbc",T);
  if(name.startsWith("porch-step")){k.plane("U",from+.014,height+5e-3,0,.027,zW-.1,"#868278",S);for(const s of sides)k.box(x,mid(height,rY(x)),s*rZ,.045,rY(x)-height,.055,"#9faaa8",M);}
  for(const z of [-8.65,-4.16,-2.11,2.11,4.16,8.65])k.plane("U",x,height+5e-3,z,w-2e-3,.22,"#b98976",T);
 }
 for(const z of [-rZ,rZ])k.beam([st,rY(st),z],[en,rY(en),z],.048,"#b5bfba",M);
}
function dtarPlanterContact(k,z){
 const d=2*(P.half-Math.abs(z)-.06);
 for(const {from,to,height} of dtarLevels()){const a=Math.max(from,-17.9),b=Math.min(to,-15.4);if(b>a)k.plane("U",mid(a,b),height+9e-3,z,b-a,d,"#ffffff","shadow","scene",1,[(a+17.9)/2.5,0,(b+17.9)/2.5,1]);}
}
function dtarLeafKit(k){
 const lvs=dtarLevels();
 return{lite:k.lite,rand:k.rand,face(pts,...st){const xs=pts.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs),lv=lvs.find(r=>mid(lo,hi)>=r.from&&mid(lo,hi)<=r.to),dx=Math.max(lv.from+.035-lo,Math.min(0,lv.to-.02-hi));k.face(pts.map(([x,y,z])=>[x+dx,y+lv.height,z]),...st);}};
}
function makeDtarSideApron(k,s){for(const {from,to,height} of sideRows){const z=s*mid(from,to);k.box(8.63,mid(height,-.7),z,3.1,height+.7,to-from,"#b1aba0",S);k.plane("U",8.63,height+4e-3,z,3.1,to-from,"#cac2b4",T);}}
function dtarSupports([x,z]){
 const ga=[x,z];
 return[...dtarLevels().map(({name,from,to,height})=>({id:"dtar-"+name,x:x+mid(from,to),z,w:to-from,d:zW-.06,y:height+.602,gradeAnchor:ga,priority:14})),{id:"dtar-hall-floor",x:x+1.05,z,w:28.02,d:25.53,y:.735,gradeAnchor:ga,priority:12},...sides.flatMap(s=>sideRows.map(({name,from,to,height})=>({id:`dtar-exit-${s>0?"south":"north"}-${name}`,x:x+8.63,z:z+s*mid(from,to),w:3.1,d:to-from,y:height+.604,gradeAnchor:ga,priority:14})))].map(s=>({...s,replacesGround:true}));
}
export{DTAR_LIFT,DTAR_PLANTER,DTAR_PORCH,dtarLeafKit,dtarLevels,dtarPlanterContact,dtarSupports,makeDtarSideApron,makeDtarSteps};
