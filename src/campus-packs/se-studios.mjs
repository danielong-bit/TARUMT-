/**
 * SE108 + SE108A, TAR UMT KL. The School of Architecture shows two
 * teaching studios with a materials room between them. Door orientation,
 * wayfinding, classroom size and fit onto this floor are interpretations.
 * See docs/SE-STUDIOS.md. The two ground rooms retain their own captions.
 */
import {SE_YAW} from './east-terraces.mjs';
import {studioSurfaces} from './se-surfaces.mjs';
import {fitStudios} from './se-furniture.mjs';
const deck=3.775,finish=deck+.003,high=3.438,edge=11.27,wall=5.145;
const joint=5.1585; // physical start of existing east-se-landing
const corridor=3.054,divider=2.585,sideDoor=4.046,throat=.342;
const pale='#e6e5df',cream='#e5dfd5',plinth='#a6a8a8',dark='#303b46',sides=[-1,1];
const mean=(a,b)=>(a+b)/2;
const captions={
 lobby:{id:'east-se108-hall',displayName:'SE · Upper gallery (illustrative)',status:'map-only'},
 studio:{id:'east-se108',displayName:'SE108 · Architecture studio (2021)',status:'photo-interior'},
 materials:{id:'east-se108a',displayName:'SE108A · Materials room (2021)',status:'photo-interior'}
};
export function seStudioCaption(id){
 switch(id){
  case 'east-se108-hall':return captions.lobby;
  case 'east-se108-left':case 'east-se108-right':return captions.studio;
  case 'east-se108a':return captions.materials;
  default:return null;
 }
}

// Support IDs prevent rain and stair effects from leaking into the rooms
// one level below. Never change the incoming listener object.
export function seStudioSound(id,sound){
 if(!sound)return sound;
 if(seStudioCaption(id))return {...sound,surface:'tile',roof:1};
 if(id==='east-se-foot'||id?.startsWith('east-se-tread-'))return {...sound,surface:'concrete'};
 if(id==='east-se-landing')return {...sound,surface:'roofed-concrete',roof:.72};
 return sound;
}

// Preserve the external footprint. Notch only the 22 cm balcony overlap, so
// a real 63 mm threshold connects the old landing to the new finished deck.
export function studioBase(b,w,d){
 const lo=-2.245,hi=3.491,end=(w+.28)/2,back=-(d+.36)/2;
 for(const [a,z] of [[-end,lo],[hi,end]])b.put(mean(a,z),3.64,0,z-a,.27,d+.36,plinth);
 b.put(mean(lo,hi),3.64,mean(back,joint),hi-lo,.27,joint-back,plinth);
 for(const s of sides)b.put(s*mean(edge,w/2),5.84,0,w/2-edge,4.19,d,cream);
 b.put(0,7.619,0,2*edge,.632,d,cream);
}

// Keep every original X/Z and yaw, but prevent the full-height blockers of
// the gallery's temporary exhibits from cutting through the upper floor.
export function studioGround(b,a){
 const gradeAnchor=b.point(0,0);
 const block=(x,z,w,d,r=0)=>a.block(...b.point(x,z),w,d,SE_YAW+r,
   {minY:-.20,maxY:deck-.031,gradeAnchor});
 const wall=(x,y,z,w,h,d,c,r=0)=>{b.put(x,y,z,w,h,d,c,r);block(x,z,w,d,r);};
 return {...b,block,wall};
}

function facade({shell:m,trim:t},b,lite){
 const head=2.15,sill=.625,top=3.58;
 for(const s of sides){
  const z=wall*s;
  // The same six paired window centres as the earlier solid facade, now
  // with real depth between the sill, transom, opening and louvres.
  const openings=Array.from({length:6},(_,j)=>Math.sign(j-2.5)*(4.3+2.64*(Math.abs(j-2.5)-.5)));
  let start=-edge;
  const fill=(x,y)=>m.xy(mean(x,y),top/2,z,y-x,top,cream);
  for(const x of openings){
   const w=1.7;
   if(s>0&&x>0&&start<0){
    fill(start,-1.853);fill(2.252,x-w/2);
    m.xy(.2,mean(2.61,top),z,4.121,top-2.61,cream);
   }else fill(start,x-w/2);
   start=x+w/2;
   m.xy(x,sill/2,z,w,sill,cream);
   m.xy(x,mean(head,top),z,w,top-head,cream);
   m.top(x,sill,z+s*.046,w+.13,.356,'#a5a7a8');
   t.xy(x,mean(sill,head),z,.054,head-sill,dark);
   t.xy(x,head-.339,z,w,.047,dark);
   for(const p of sides){
    t.xy(x+p*.832,mean(head,sill),z,.042,head-sill,dark);
    t.yz(x+p*.786,head-.18,z+s*.299,.045,.794,'#5a6268');
   }
   const n=lite?3:s>0?6:4;
   for(let i=0;i<n;i++){
    const y=head+.181-.637*i/n,out=z+s*(.237+i*.014);
    m.quad([x-.91,y-.044,out+s*.20],[x+.91,y-.044,out+s*.20],
      [x+.91,y,out],[x-.91,y,out],'#b9bdbf',[.87,.87,1,1]);
   }
  }
  fill(start,edge);
 }
 // Only the centre pair is open. The existing canopy and ground sign stay.
 for(const [a,c] of [[-1.85,-.75],[1.15,2.25]])b.pane(mean(a,c),5.06,5.161,c-a,2.582,.069,'#2f434b');
 b.pane(.2,6.197,5.161,1.9,.343,.065,'#3f5964');
 for(const x of [-1.85,-.75,1.15,2.25])b.put(x,5.039,5.185,.062,2.59,.17,dark);
 b.put(.2,6.013,5.185,1.89,.064,.155,dark);
}

function partitions(m,b,block){
 const {shell:q,trim:t}=m;
 q.top(0,0,mean(-wall,joint),2*edge,wall+joint,'#c6c5bb');
 q.top(0,high,0,2*edge,wall*2,'#252830');
 // Sparse joints rather than a tiled chequerboard. A dark reveal separates
 // each teaching bay from the brighter gallery.
 for(let i=-9;i<=9;i++)t.top(i*1.194,.0017,0,.012,wall*2,'#b1b1a8');
 for(let i=-4;i<=4;i++)t.top(0,.001,1.167*i,2*edge,.012,'#b3b2a5');
 t.xy(0,.054,-wall+.007,edge*2,.099,'#64666a');
 for(const [x,v] of [[-edge,-.75],[1.15,edge]])t.xy(mean(x,v),.054,wall-.007,v-x,.099,'#64666a');
 function cross(a,d){
  q.xy(mean(a,d),high/2,corridor,d-a,high,'#d1d1cb');
  block(mean(a,d),corridor,d-a,.104);
 }
 cross(-sideDoor+.842,sideDoor-.842);
 for(const s of sides){
  const outer=s*edge,split=s*divider,entry=s*sideDoor;
  b.word('',s*7.165,finish+1.582,corridor+.024,2.138,1.375,pale,dark,0,'crit');
  b.word('',s*8.659,finish+1.376,-4.822,1.655,1.063,pale,dark,0,'crit');
  block(outer,0,.153,2*wall);
  t.yz(outer-s*.079,high/2,mean(-wall,corridor),wall+corridor,high,'#323540');
  cross(Math.min(outer,entry+s*.842),Math.max(outer,entry+s*.842));
  q.xy(entry,mean(2.36,high),corridor,1.684,high-2.36,'#d1d1cb');
  for(const k of sides)t.yz(entry+k*.84,1.18,corridor,.148,2.36,dark);
  t.top(entry,2.36,corridor,1.68,.151,dark);
  b.word('SE108   /   STUDIO',entry,finish+2.608,corridor+.04,1.818,.354,'#263238','#f4f2eb');

  for(const [a,d] of [[-wall,throat-.842],[throat+.842,corridor]]){
   q.yz(split,high/2,mean(a,d),d-a,high,'#c3c3bb');
   block(split,mean(a,d),.123,d-a);
  }
  q.yz(split,mean(2.345,high),throat,1.684,high-2.345,'#c3c3bb');
  // Slim vertical glazed strips beside each open materials-room door.
  for(const k of sides){
   t.xy(split,1.1725,throat+k*.841,.162,2.345,'#e6e4dc');
   const x=split+k*.012;
   for(const v of [-.989,-1.413]){
    t.yz(x,1.17,v,.238,2.184,dark);
    t.yz(x+k*.003,1.17,v,.182,2.113,'#506b86');
   }
  }
  t.top(split,2.345,throat,.162,1.682,'#e6e4dc');
  b.word('SE108A   /   MATERIALS',split+s*.02,finish+2.56,throat,1.912,.35,'#434648','#fff6de',s*Math.PI/2);
 }
 block(0,-wall,2*edge,.125);
 for(const [a,d] of [[-edge,-.75],[1.15,edge]])block(mean(a,d),wall,d-a,.133);
 // Original pin-up above the sample shelves, facing into the room.
 b.word('',0,finish+2.92,2.949,1.294,.782,pale,dark,Math.PI,'crit');
 b.word('INTERIOR  ARCHITECTURE',0,finish+1.736,corridor+.026,3.316,.459,'#303940','#f8f1df');
 b.word('SE108  +  SE108A    /    2021 STUDY',0,finish+1.321,corridor+.026,3.015,.282,'#dbdad2','#34424b');
}

export function installStudioFloor(T,b,a){
 const gradeAnchor=b.point(0,0);
 const support=(id,x0,x1,z0,z1)=>{
  const [x,z]=b.point(mean(x0,x1),mean(z0,z1));
  a.support({id:'east-se108'+id,x,z,w:x1-x0,d:z1-z0,y:finish,yaw:SE_YAW,priority:25,gradeAnchor});
 };
 support('-hall',-edge,edge,corridor,joint);
 support('-left',-edge,-divider,-wall,corridor);
 support('a',-divider,divider,-wall,corridor);
 support('-right',divider,edge,-wall,corridor);
 const block=(x,z,w,d)=>a.block(...b.point(x,z),w,d,SE_YAW,
    {minY:deck-.068,maxY:deck+high,gradeAnchor});
 const m=studioSurfaces(T,b,a,finish,SE_YAW);
 facade(m,b,a.lite);partitions(m,b,block);
 fitStudios(m,block,high,a.lite);
 m.finish();
}
