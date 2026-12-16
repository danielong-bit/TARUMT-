// School of Architecture's June 2020 public panorama is unnamed. This is
// the representative room in DK 2, not a claim about its physical floor plan.
import {sides} from './bay-kit.mjs';

const FLOOR=.124, REAR=-1.02, PITCH=.4, RISE=.116, HALF=.8;
const tile='#e3ded1', steel='#424748', ink='#27292e';
const mid=(a,b)=>(a+b)/2;

// One definition for solid risers, visible nosings, floor contacts and seats.
// A level cross-aisle runs in front of the rear rake, not through the chairs.
export function lectureDeck(){
 const d=[{id:'front',a:4.569,b:REAR,y:FLOOR,depth:7.536}];
 for(let i=0;i<6;i++)d.push({id:'step-'+(i+1),a:REAR-i*PITCH,b:REAR-(i+1)*PITCH,
   y:FLOOR+(i+1)*RISE,depth:HALF*2});
 d.push({id:'landing',a:d.at(-1).b,b:-4.44,y:d.at(-1).y,depth:7.12});
 return d;
}

// Color lives on each instance so six shell colors share a single buffer.
// The negative space in the molded back is real from both sides.
export function fixedChair(k,x,y,z,hue,open=false){
 k.repeated('Molded seat shell',({box,face})=>{
   const white='#ffffff';
   box(.005,.45,0,.413,.049,.419,white);
   function band(x0,y0,w0,x1,y1,w1,cut=0){
     for(const side of cut?sides:[1]){
       const [lo0,hi0,lo1,hi1]=cut?(side>0?[cut,w0,cut,w1]:[-w0,-cut,-w1,-cut]):[-w0,w0,-w1,w1];
       const front=[[x0,y0,hi0],[x0,y0,lo0],[x1,y1,lo1],[x1,y1,hi1]];
       const back=front.map(([a,b,c])=>[a-.024,b,c]);
       face(front,white,'paint','scene',[.78,.78,1,1]);
       face([...back].reverse(),white,'paint','scene',[.88,.88,.55,.55]);
       for(let i=0;i<4;i++){const j=(i+1)%4;face([front[i],back[i],back[j],front[j]],white,'paint','scene',i===2?1.16:.71);}
     }
   }
   band(-.182,.451,.182,-.198,.547,.205);
   band(-.198,.547,.205,-.204,.604,.208,.139);
   band(-.204,.604,.208,-.241,.809,.214);
   band(-.241,.809,.214,-.248,.855,.166);
 },x,y,z,0,1,hue);
 k.repeated(open?'Writing ledge down':'Writing ledge folded',({box})=>{
   box(0,.025,0,.167,.043,.216,steel);
   box(0,.224,0,.074,.373,.083,ink);
   box(.014,.397,.214,.076,.075,.108,ink);
   box(.035,.53,.235,.055,.28,.052,steel);
   box(.01,.665,.234,.38,.037,.057,ink);
   if(open)box(.145,.704,.079,.324,.038,.327,ink);
   else box(.141,.53,.245,.312,.263,.038,ink);
   if(!k.lite)box(.184,.668,.233,.05,.038,.051,'#b3b4ac');
 },x,y,z);
}

export function installLectureBank(k,api,palette){
 const [ox,oz]=k.origin,deck=lectureDeck();
 const support=(id,x,z,w,d,y,priority=22)=>api.support({
   id:'dk2-'+id,x:ox+x,z:oz+z,w,d,y,priority,gradeAnchor:k.origin
 });
 for(const s of sides)support(s<0?'north':'south',2.52,s*3.938,2.087,.72,.1305,24);
 function slab(a,b,z,depth,y){
   const x=mid(a,b),bottom=.113;
   k.box(x,mid(y,bottom),z,a-b,y-bottom,depth,'#bebab0','stone');
   k.plane('U',x,y+.001,z,a-b,depth,tile,'tile');
 }
 for(const row of deck){
   const {id,a,b,y,depth}=row;
   support(id,mid(a,b),0,a-b,depth,y);
   if(id==='front')continue; // The original tiled slab and thresholds stay put.
   slab(a,b,0,depth,y);
   if(id!=='landing'){
     k.plane('U',a-.024,y+.004,0,.034,depth-.028,'#6b7171','metal');
     k.plane('E',a+.001,y-.018,0,depth-.028,.032,'#948f81','stone');
   }
 }
 for(const side of sides){
   const cz=side*1.935;
   k.block(.79,cz,1.448,2.27);
   k.block(mid(REAR,deck.at(-1).a),cz,REAR-deck.at(-1).a,2.27);
   for(let row=0;row<5;row++){
     const rear=row-2,at=rear<0?null:deck[rear*2+2];
     const x=at?at.a:1.19-row*.79,y=at?at.y:FLOOR;
     if(at)slab(at.a+PITCH,at.b,side*2.18,2.76,y);
     k.contact(x,cz,.827,2.36,y+.005);
     k.box(x,y+.373,cz,.078,.061,2.173,steel);
     for(let j=0;j<4;j++){
       const z=side*(1.09+.552*j),note=side>0&&row===1&&j===0;
       fixedChair(k,x,y,z,palette[(j+row*5+(side>0?2:1)+(row%3===0?3:1))%palette.length],
          note||(row*4+j+(side>0?3:0))%7===0);
       if(note)k.box(x+.149,y+.736,z+.079,.215,.022,.164,'#e2dac2','paint','after',-.12);
     }
   }
 }
 // Short central soffit and suspended projector from the faculty panorama.
 k.box(.542,4.868,0,.817,.297,3.216,'#687376');
 k.box(.53,4.522,0,.05,.401,.053,steel);
 k.box(.53,4.286,0,.292,.129,.352,'#ebece6');
 k.box(.685,4.286,.086,.04,.085,.091,'#31393a');
 if(!k.lite)for(let i=0;i<5;i++)k.plane('W',.381,4.285,-.087+i*.043,.017,.082,'#696e69');
}
