import {campusProfile} from '../campus-height.mjs';
import {top} from './placement.mjs';

// Owners' route topology: two separate descending approaches. The elevations,
// step count, widths and frontage positions are fitted, not measured.
export const drop=1.05;
export const ramp=Object.freeze({east:-40.79,west:-43.22,north:6.27,south:8.87});
export const flight=Object.freeze({east:-40.79,west:-45.51,north:-4.81,south:-2.62,count:7});
const rim={west:-42.46,east:-40.79,north:-13.47,south:20.44};
export const entryCuts=Object.freeze([ramp,flight,rim].map((r,i)=>({id:['yum-front-ramp-cut','yum-front-stairs-cut','yum-front-apron-setback'][i],x:(r.west+r.east)/2,z:(r.north+r.south)/2,w:r.east-r.west,d:r.south-r.north,feather:.025})));
export const entryPavingCuts=Object.freeze([{west:-46.0,east:-40.79,north:-13.47,south:20.44}]);
export const pocketRoutes=Object.freeze({
 'roadside-stairs':[[-40.55,-3.75],[-44.65,-3.75],[-46.54,-3.75],[-49.65,-3.75]],
 'roadside-ramp':[[-40.55,7.23],[-43.70,7.23],[-43.7,11.54]],
 'coffee-store-to-yum':[[-43.7,11.54],[-43.7,14.1],[-43.66,17.69],[-45.7,17.69],[-47.89,17.69],[-50.05,17.69]]
});
export const pocketViews=Object.freeze([
 ['front-down-stairs',-42.55,-3.75,Math.PI/2,-.31,'yum-front-stair-3'],
 ['front-round-dining',-47.52,-3.75,Math.PI/2,-.09,'yum-hall'],
 ['front-slope',-40.48,7.54,Math.PI/2,-.28,'yum-front-sidewalk'],
 ['front-coffee-store',-43.71,11.54,1.94,.03,'yum-foyer'],
 ['front-restaurant',-43.65,16.63,1.51,-.04,'yum-foyer']
]);
// Remove only the two lane footprints from the lower entrance slab. Their
// last surfaces meet the indoor level without an extra rise.
export function subtractEntryFloor(x0,x1,z0,z1){
 let rows=[[x0,x1,z0,z1]];
 for(const {west,east,north,south} of [ramp,flight]){
  rows=rows.flatMap(([x,X,z,Z])=>{
   const l=Math.max(x,west),r=Math.min(X,east),n=Math.max(z,north),s=Math.min(Z,south);
   if(l>=r||n>=s)return [[x,X,z,Z]];
   return [[x,X,z,n],[x,X,s,Z],[x,l,n,s],[r,X,n,s]].filter(([a,b,c,d])=>b-a>1e-6&&d-c>1e-6);
  });
 }
 return rows;
}
export function frontPocket(k){
 if(!k.a.highRelief)return;
 const {a,box,panel,bar,solid,support,horizontal,piece,counts}=k;
 k.set('shell');
 for(const cut of entryCuts)a.terrainCut?.(cut);
 const curb=0xc7bdad,rail=0xdbdbcd,strip=0xd6bc79;
 function flat(id,x,X,z,Z,y,tint){
  horizontal(x,X,z,Z,y,tint,'ceramic',1.38);
  box((x+X)/2,y-.105,(z+Z)/2,X-x,.2,Z-z,curb,'coat');
  support(id,x,X,z,Z,y);
 }
 flat('yum-front-sidewalk',-40.79,-40.02,-13.45,19.8,drop,0xe1d5ca);
 horizontal(-40.075,-40.025,-13.42,19.75,drop+.002,0x535753,'metal');
 for(const s of [ramp,flight]){
   for(const z of [s.north,s.south]){
    box((s.west+s.east)*.5,drop*.45,z,s.east-s.west,drop*1.13,.104,curb,'coat');
    // Mount the rail on the passage face of the retaining wall. At the
    // foot the rail sits below the cap, so a centreline rail disappears.
    const side=z===s.north?1:-1,rz=z+side*.113;
    bar([s.west,.78,rz],[s.east,drop+.78,rz],.055,rail,'metal',.055,'stem');
    for(let i=0;i<=4;i++){
     const t=.07+.86*i/4,x=s.west+(s.east-s.west)*t,y=drop*t+.78;
     if(y<drop*1.015){
      box(x,y-.036,z+side*.081,.045,.045,.063,rail,'metal');
      box(x,y-.018,rz,.043,.075,.044,rail,'metal');
     }else{
      box(x,(y+drop*.99)/2,rz,.043,y-drop*.99,.043,rail,'metal');
      box(x,drop*.99,z+side*.061,.07,.047,.151,rail,'metal');
     }
    }
    solid((s.west+s.east)/2,z,s.east-s.west,.1);
   }
 }
 const r=ramp,m=drop/(r.east-r.west);
 panel([[r.west,0,r.south],[r.east,drop,r.south],[r.east,drop,r.north],[r.west,0,r.north]],0xccc1ad,'ceramic',[0,0,2.2,1.4]);
 support('yum-front-slope',r.west,r.east,r.north,r.south,drop*.5,{slopeX:m,priority:10});
 const s=flight,d=(s.east-s.west)/s.count;
 for(let i=0;i<s.count;i++){
  const X=s.east-i*d,x=X-d,y=drop*(1-(i+1)/s.count);
  horizontal(x,X,s.north,s.south,y,0xc7beae,'ceramic',1.45);
  horizontal(X-.056,X-.015,s.north+.095,s.south-.095,y+.003,strip,'metal');
  box((x+X)/2,y-.097,(s.north+s.south)/2,d,.187,s.south-s.north,curb,'coat');
  panel([[X,y,s.south],[X,y,s.north],[X,y+drop/s.count,s.north],[X,y+drop/s.count,s.south]],0xc0ae96,'coat');
  support('yum-front-stair-'+(i+1),x,X,s.north,s.south,y,{stair:true,priority:10});
  counts.risers++;
 }
 // A clear continuous aisle goes straight through the east screen to rounded
 // tables on both sides. The model does not require anyone to turn back uphill.
 for(let i=0;i<32;i++){
  const c=[-49.23,.0035,-3.68],p=t=>[c[0]+Math.cos(t)*2.73,c[1],c[2]+Math.sin(t)*2.73],d=2*Math.PI/32;
  panel([c,p((i+1)*d),p(i*d)],i%2?0xd8d2c1:0xd5cdba,'ceramic',[0,0,.9,1]);
 }
 for(const [x,z] of [[-47.87,-5.20],[-47.88,-2.12],[-52.02,-5.25]]){
  piece('drum',x,.758,z,1.35,.069,1.35,0xb7b2a0,'poly');
  piece('drum',x,.375,z,.155,.73,.155,0x465a54,'metal');
  piece('drum',x,.037,z,.66,.074,.66,0x4c5e53,'metal');
  for(let i=0;i<4;i++){
   const t=(i+.5)*Math.PI/2,xx=x+Math.cos(t)*.88,zz=z+Math.sin(t)*.88;
   piece('drum',xx,.455,zz,.39,.055,.39,0x3a655c,'poly');
   piece('drum',xx,.22,zz,.054,.45,.054,0x40484a,'metal');
  }
  solid(x,z,1.95,1.78);
 }
 // A distinct restaurant frontage after the coffee/shop corner, before the
 // cafeteria dining aisle. No unverified tenant name.
 const x=-46.39,z=15.72;
 box(x,.46,z,.58,.92,1.91,0x81766a,'coat');
 box(x+.08,.94,z,.78,.07,2.02,0x807974,'metal');
 box(x-.36,1.66,z,.12,1.42,2.4,0xc19b70,'coat');
 box(x-.22,2.42,z,.46,.37,2.44,0x344744,'coat');
 k.artFace('restaurant',x+.017,2.42,z,2.11,.28,Math.PI/2,'poster');
 for(const i of [-1,0,1]){
  box(x+.12,1.02,z+i*.51,.30,.105,.355,0xdfd4bd,'ceramic');
  piece('drum',x-.02,1.12,z+i*.51,.23,.11,.23,0xa4743a,'poly');
 }
 solid(x,z,.84,2.04);
 // Close the ends of the existing terrain cut, not the foyer. The
 // retaining faces rise with the existing street grade and taper down
 // into the lower landing on the open (west) side. Supports stay intact.
 const segments=12, insideEdge=-40.80-.15/2;
 for(const z of [rim.north,rim.south]){
  const north=z===rim.north;
  const end=z+(north?-.018:.018);
  for(let i=0;i<segments;i++){
   const x=rim.west+(insideEdge-rim.west)*i/segments;
   const X=rim.west+(insideEdge-rim.west)*(i+1)/segments;
   const y=Math.max(0,campusProfile(x,z)-top);
   const Y=Math.max(0,campusProfile(X,z)-top);
   const face=[[x,-.24,z],[X,-.24,z],[X,Y,z],[x,y,z]];
   const cap=[[x,y,z],[X,Y,z],[X,Y,end],[x,y,end]];
   panel(north?face:[...face].reverse(),curb,'coat');
   panel(north?cap:[...cap].reverse(),curb,'coat');
  }
  // At the high end this is a retaining wall, not a step shortcut. The
  // avatar's existing radius also covers the narrow one-way drop band.
  const start=-41.61;
  solid((start+rim.east)/2,z,rim.east-start,.046);
 }
 for(const [z,Z] of [[rim.north,-13.45],[19.8,rim.south]]){
  box(-40.80,drop*.51,(z+Z)/2,.15,drop*1.06,Z-z,curb,'coat');
  solid(-40.80,(z+Z)/2,.115,Z-z);
 }
 // Retain the rest of the street apron as a through sidewalk above the
 // setback, with a raised edge at the openings; passage width is unchanged.
 for(const [z,Z] of [[-13.45,s.north],[s.south,r.north],[r.south,19.8]]){
  const len=Z-z;
  box(-40.80,drop*.51,(z+Z)/2,.15,drop*1.06,len,curb,'coat');
  bar([-40.80,drop+.61,z],[-40.80,drop+.61,Z],.047,rail,'metal',.047,'stem');
  for(let i=0;i<=Math.ceil(len/1.7);i++){
   const t=i/Math.ceil(len/1.7);
   box(-40.80,drop+.29,z+t*len,.041,.63,.041,rail,'metal');
  }
  solid(-40.8,(z+Z)/2,.115,len);
 }
}
