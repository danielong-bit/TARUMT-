import {campusProfile} from "../campus-height.mjs";
import {top} from "./placement.mjs";
import {CR,CT,MT,PL,SH,boxes,pieces} from "./kit.mjs";
const drop=1.05,ramp=Object.freeze({east:-40.79,west:-43.22,north:6.27,south:8.87}),flight=Object.freeze({east:-40.79,west:-45.51,north:-4.81,south:-2.62,count:7}),rim={west:-42.46,east:-40.79,north:-13.47,south:20.44};
const entryCuts=Object.freeze([ramp,flight,rim].map((r,i)=>({id:["yum-front-ramp-cut","yum-front-stairs-cut","yum-front-apron-setback"][i],x:(r.west+r.east)/2,z:(r.north+r.south)/2,w:r.east-r.west,d:r.south-r.north,feather:.025})));
const entryPavingCuts=Object.freeze([{west:-46,east:-40.79,north:-13.47,south:20.44}]);
const pocketRoutes=Object.freeze({"roadside-stairs":[[-40.55,-3.75],[-44.65,-3.75],[-46.54,-3.75],[-49.65,-3.75]],"roadside-ramp":[[-40.55,7.23],[-43.7,7.23],[-43.7,11.54]],"coffee-store-to-yum":[[-43.7,11.54],[-43.7,14.1],[-43.66,17.69],[-45.7,17.69],[-47.89,17.69],[-50.05,17.69]]});
const pocketViews=Object.freeze([["front-down-stairs",-42.55,-3.75,Math.PI/2,-.31,"yum-front-stair-3"],["front-round-dining",-47.52,-3.75,Math.PI/2,-.09,"yum-hall"],["front-slope",-40.48,7.54,Math.PI/2,-.28,"yum-front-sidewalk"],["front-coffee-store",-43.71,11.54,1.94,.03,"yum-foyer"],["front-restaurant",-43.65,16.63,1.51,-.04,"yum-foyer"]]);
function subtractEntryFloor(x0,x1,z0,z1){
 let rows=[[x0,x1,z0,z1]];
 for(const {west,east,north,south} of [ramp,flight])rows=rows.flatMap(([x,X,z,Z])=>{const l=Math.max(x,west),r=Math.min(X,east),n=Math.max(z,north),s=Math.min(Z,south);return l>=r||n>=s?[[x,X,z,Z]]:[[x,X,z,n],[x,X,s,Z],[x,l,n,s],[r,X,n,s]].filter(([a,b,c,d])=>b-a>1e-6&&d-c>1e-6);});
 return rows;
}
export const rampScreenX=-41.3;
function frontPocket(k){
 if(!k.a.highRelief)return;const {a,box,panel,bar,solid,support,horizontal,counts}=k,cb=0xc7bdad,rl=0xdbdbcd;
 k.set(SH);for(const cut of entryCuts)a.terrainCut?.(cut);
 horizontal(-40.79,-40.02,-13.45,19.8,drop,0xe1d5ca,CR,1.38);box(-40.405,drop-.105,3.175,.77,.2,33.25,cb,CT);support("yum-front-sidewalk",-40.79,-40.02,-13.45,19.8,drop);horizontal(-40.075,-40.025,-13.42,19.75,drop+.016,0x535753,MT);
 for(const s of [ramp,flight])for(const z of [s.north,s.south]){
  const sd=z===s.north?1:-1,rz=z+sd*.113;box((s.west+s.east)*.5,drop*.45,z,s.east-s.west,drop*1.13,.104,cb,CT);bar([s.west,.78,rz],[s.east,drop+.78,rz],.055,rl,MT,.055,"stem");
  for(let i=0;i<=4;i++){const t=.07+.86*i/4,x=s.west+(s.east-s.west)*t,y=drop*t+.78;boxes(k,y<drop*1.015?[[x,y-.036,z+sd*.081,.045,.045,.063,rl],[x,y-.018,rz,.043,.075,.044,rl]]:[[x,(y+drop*.99)/2,rz,.043,y-drop*.99,.043,rl],[x,drop*.99,z+sd*.061,.07,.047,.151,rl]],MT);}
  solid((s.west+s.east)/2,z,s.east-s.west,.1);
 }
 panel([[ramp.west,0,ramp.south],[ramp.east,drop,ramp.south],[ramp.east,drop,ramp.north],[ramp.west,0,ramp.north]],0xccc1ad,CR,[0,0,2.2,1.4]);support("yum-front-slope",ramp.west,ramp.east,ramp.north,ramp.south,drop*.5,{slopeX:drop/(ramp.east-ramp.west),priority:10});
 const d=(flight.east-flight.west)/flight.count;
 for(let i=0;i<flight.count;i++){const X=flight.east-i*d,x2=X-d,y=drop*(1-(i+1)/flight.count);horizontal(x2,X,flight.north,flight.south,y,0xc7beae,CR,1.45);horizontal(X-.056,X-.015,flight.north+.095,flight.south-.095,y+3e-3,0xd6bc79,MT);box((x2+X)/2,y-.097,(flight.north+flight.south)/2,d,.187,flight.south-flight.north,cb,CT);panel([[X,y,flight.south],[X,y,flight.north],[X,y+drop/flight.count,flight.north],[X,y+drop/flight.count,flight.south]],0xc0ae96,CT);support("yum-front-stair-"+(i+1),x2,X,flight.north,flight.south,y,{stair:true,priority:10});counts.risers++;}
 for(const sd of [-1,1])for(let i=0;i<10;i++){const a=i*Math.PI/20,b=(i+1)*Math.PI/20,w=2.73*Math.cos(a),nr=2.73*Math.cos(b),z=-3.68+sd*2.73*Math.sin(a),e=-3.68+sd*2.73*Math.sin(b);if(i<9)horizontal(-49.23-nr,-49.23+nr,Math.min(z,e),Math.max(z,e),.0035,0xdcd2bc,CR,2.4);for(const sg of [-1,1]){const x=-49.23+sg*w,inn=-49.23+sg*nr;panel([[x,.0035,z],[inn,.0035,z],[inn,.0035,e]],0xdcd2bc,CR,[x/2.4,-z/2.4,inn/2.4,-e/2.4]);}}
 for(const [x,z] of [[-47.87,-5.2],[-47.88,-2.12],[-52.02,-5.25]]){
  pieces(k,[[x,.758,z,1.35,.069,1.35,0xe5d8bb,PL],[x,.729,z,1.36,.021,1.36,0x8c9595,MT],[x,.69,z,.42,.064,.42,0x30383b,MT],[x,.375,z,.155,.65,.155,0x30383b,MT],[x,.037,z,.66,.074,.66,0x30383b,MT]],"drum");k.contact?.(x,z,1.54,1.54,.007);
  for(let i=0;i<4;i++){const t=(i+.5)*Math.PI/2,xx=x+Math.cos(t)*.88,zz=z+Math.sin(t)*.88;pieces(k,[[xx,.455,zz,.39,.055,.39,0x21458d,PL],[xx,.412,zz,.32,.035,.32,0x30383b,MT],[xx,.22,zz,.076,.4,.076,0x8c9595,MT],[xx,.022,zz,.237,.044,.237,0x30383b,MT]],"drum");k.contact?.(xx,zz,.52,.52,.007);}solid(x,z,1.95,1.78);
 }
 const x0=-44.14,x1=rampScreenX,z0=6.02,z1=9.08,sg=k.lite?6:8,aY=t=>3.6+.44*Math.sin(t*Math.PI),aZ=t=>z0+(z1-z0)*t;
 for(let i=0;i<sg;i++){const t0=i/sg,t1=(i+1)/sg,za=aZ(t0),zb=aZ(t1),ya=aY(t0),yb=aY(t1);panel([[x0,ya,za],[x1,ya,za],[x1,yb,zb],[x0,yb,zb]],0x2e7d47,"awning");panel([[x1,ya,za],[x1,5.75,za],[x1,5.75,zb],[x1,yb,zb]],0x2e7d47,"awning");bar([x1,ya,za],[x1,5.75,za],.041,0xeef2f5,MT);bar([x0,ya,za],[x1,ya,za],.032,0x93a4af,MT);for(const xe of [x0,x1])bar([xe,ya-.04,za],[xe,yb-.04,zb],.055,0xd8dede,MT);}
 bar([x1,3.6,z1],[x1,5.75,z1],.041,0xeef2f5,MT);bar([x1,5.75,z0],[x1,5.75,z1],.085,0xeef2f5,MT);
 for(const xe of [x0,x1]){bar([xe,3.56,z0],[xe,3.56,z1],.06,0xd8dede,MT);for(const t of k.lite?[.25,.5,.75]:[.2,.4,.5,.6,.8])bar([xe,3.58,aZ(t)],[xe,aY(t)-.04,aZ(t)],.038,0xcbd3d5,MT);if(!k.lite){bar([xe,3.58,aZ(.2)],[xe,aY(.4)-.04,aZ(.4)],.03,0xcbd3d5,MT);bar([xe,3.58,aZ(.8)],[xe,aY(.6)-.04,aZ(.6)],.03,0xcbd3d5,MT);}}
 for(const zc of [z0,z1]){boxes(k,[[(x0+x1)*.5,3.55,zc,x1-x0+.08,.1,.075,0x5c6669],[x1,(drop+3.6)*.5,zc,.095,3.6-drop,.095,0x6c7578]],MT);bar([x1,3.05,zc],[x1-.5,3.55,zc],.045,0x6c7578,MT);}
 for(const [n,s] of [[-12.52,flight.north],[flight.south,ramp.north]])box(rim.east,(drop-.24)/2,(n+s)/2,.09,drop+.22,s-n,cb,CT);
 for(const z of [rim.north,rim.south]){const nr=z===rim.north,en=z+(nr?-.018:.018);for(let i=0;i<12;i++){const x2=rim.west+(-40.875-rim.west)*i/12,X=rim.west+(-40.875-rim.west)*(i+1)/12,y=Math.max(0,campusProfile(x2,z)-top),Y=Math.max(0,campusProfile(X,z)-top),f=[[x2,-.24,z],[X,-.24,z],[X,Y,z],[x2,y,z]],c=[[x2,y,z],[X,Y,z],[X,Y,en],[x2,y,en]];panel(nr?f:[...f].reverse(),cb,CT);panel(nr?c:[...c].reverse(),cb,CT);}solid((-41.61+rim.east)/2,z,rim.east+41.61,.046);}
 for(const [z,Z] of [[rim.north,-13.45],[19.8,rim.south],[ramp.south,19.8]]){const len=Z-z;box(-40.8,drop*.51,(z+Z)/2,.15,drop*1.06,len,cb,CT);solid(-40.8,(z+Z)/2,.115,len);if(z===ramp.south){bar([-40.8,drop+.61,z],[-40.8,drop+.61,Z],.047,rl,MT,.047,"stem");const p=Math.ceil(len/1.7);for(let i=0;i<=p;i++)box(-40.8,drop+.29,z+i/p*len,.041,.63,.041,rl,MT);}}
}
export{drop,entryCuts,entryPavingCuts,flight,frontPocket,pocketRoutes,pocketViews,ramp,subtractEntryFloor};
