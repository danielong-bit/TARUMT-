import {isEastRamp} from './approaches.mjs';

export function* paintRoads(g,roads,streets,line,path,rect){
 const kerbed=roads.filter(r=>r[3]!=='gate4-lot'&&r[3]!=='court-parking');
 for(const [i,[,width,pts]] of streets.entries()){if((i&63)===0)yield;line(pts,width+1.7,'#f3f4f0');}
 for(const [kind,pts,width] of kerbed)line(pts,width+(kind==='road'?2.7:1),'#c2c8ad');
 for(const [kind,pts,width] of kerbed)line(pts,width+(kind==='road'?1.9:.58),'#f3efde');
 const motor=kerbed.filter(([kind])=>kind==='road');
 for(const [,pts,width] of motor)line(pts,width+.47,'#f3edd7');
 const taper=(e,col)=>{path([[329,20.5-e],[354.45,21.89-e],[354.45,27.49+e],[329,33.5+e]]);g.closePath();g.fillStyle=col;g.fill();};
 taper(.88,'#f3f4f0');
 const nearJ=pts=>pts.some(([x,z])=>(x+247)**2+(z+54)**2<441);
 for(const [,pts,width] of motor)line(pts,width,'#707b7a');
 for(const [i,[id,width,pts]] of streets.entries()){if((i&63)===0)yield;line(pts,width,isEastRamp(id)||nearJ(pts)?'#8b9594':width>=4.5?'#9ca8a9':'#b0babb');}
 for(const [,pts,width] of motor)line(pts,width-.54,'#8b9594');
 taper(0,'#8b9594');
 const [,aisle,aisleWidth]=roads.find(r=>r[3]==='gate4-lot');line(aisle,aisleWidth,'#8b9594');
 const [,parking,parkingWidth]=roads.find(r=>r[3]==='court-parking');line(parking,parkingWidth,'#8b9594');
 for(let j=0;j<6;j++)for(const x of [50.3,57.1])rect(x,28.6+1.35*j,2.91,.14,'#ede9da',.12);
 for(let i=0;i<12;i++)rect(36.25+i*1.26,32.9+i*.055,.14,2.23,'#ebe8db',-.18);
 g.lineCap='butt';
 for(const [i,[,width,pts]] of streets.entries())if(width>5){
  if((i&63)===0)yield;
  const lane=nearJ(pts)?pts.filter(([x,z])=>(x+247)**2+(z+54)**2>100):pts;
  if(lane.length>1)line(lane,.17,'#f4f3e8',[2.3,2.75]);
 }
 for(const [,pts,width,id] of motor){
  yield;
  const route=id==='melati-return'?pts.filter(([x])=>x>-238):id==='bus-loop'?pts.filter(([,z])=>z<124):
   id==='gate3-spur'?[[-208.6,-25.4],...pts.filter(([x])=>x>-210)]:pts;
  if(width<=4||id==='gate1-apron'||id==='arena-dropoff'||id==='gate6-dropoff'||id==='sri-rampai-edge'||id?.startsWith('east-parking'))continue;
  const vis=([x,z])=>id==='arena-east'?x<98:id==='east-campus'?z<51:id==='malinja-bend'?x<86||x>97:id==='library-to-east'?(x<117&&z<0)||(x>109&&z>-74):true;
  for(let i=0,st=0;i<=route.length;i++){
   if(i<route.length&&vis(route[i]))continue;
   if(i-st>1)line(route.slice(st,i),.22,'#f6f2df',[2.2,2.5]);
   st=i+1;
  }
 }
 for(const [,pts,,id] of motor){
  if(id!=='east-parking-return'&&id!=='sri-rampai-edge')continue;
  const i=pts.length>>1,[x,z]=pts[i],dx=pts[i+1][0]-pts[i-1][0],dz=pts[i+1][1]-pts[i-1][1],len=Math.hypot(dx,dz);
  if(len<.01)continue;
  const at=(u,v)=>[x+(dx*u-dz*v)/len,z+(dz*u+dx*v)/len];
  line([at(-1.9,0),at(1.5,0)],.31,'#f7f4e7');line([at(.15,-.74),at(1.55,0),at(.15,.74)],.32,'#f7f4e7');
 }
 return {motor,aisle,aisleWidth};
}
