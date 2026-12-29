// In-app viewers sometimes disable WebGL. Keep the real map and the
// project's location photos usable without starting any 3D frame loop.
import {icon} from './overview/icons.mjs';
const places=[
 ['gate-1','Gate 1'],['library','Main Library'],['dtar','Dewan Tunku Abdul Rahman'],
 ['red-bricks','Red Bricks'],['block-c','Block C'],['yum-yum','Yum Yum Cafeteria'],
 ['round-tables','Yum Yum dining hall'],['rimba','Rimba'],['arena-sign','Arena entrance'],
 ['track-bend','Sky Field'],['swimming-pool','Swimming pool'],['pool-parking','Pool parking'],
 ['sports','Sports facilities'],['citc','CITC'],['gate-7','Gate 7'],['heritage','Heritage'],
 ['hostel','Hostel'],['sc','Casuarina Café']
];
export function openPhotoGuide(previews,walk){
 const photos=places.filter(([k])=>previews[k]);
 const guide=document.createElement('main');
 guide.id='photo-guide';
 guide.innerHTML=`<header><button type="button" id="pg-home">${icon('undo')}Home</button>
  <strong>TAR UMT</strong><button type="button" id="pg-toggle"></button></header>
  <p>3D walking needs WebGL 2. You can still browse the map and photos here.</p>
  <div id="pg-viewport" tabindex="0"><img alt=""></div>
  <footer><button id="pg-prev" type="button"></button><span aria-live="polite"></span><button id="pg-next" type="button"></button></footer>`;
 const get=id=>guide.querySelector('#pg-'+id),img=guide.querySelector('img'),vp=get('viewport');
 let map=!walk||!photos.length,idx=0,scale=1;
 function draw(){
  const [key,label]=map?['official-campus-map','Kuala Lumpur Campus']:photos[idx];
  guide.dataset.view=map?'map':'photo';
  img.alt=label;
  if(img.getAttribute('src')!==previews[key])img.src=previews[key];
  img.style.width=map?scale*100+'%':'100%';
  img.style.height=map?scale*100+'%':'100%';
  get('toggle').textContent=map?'Photos':'Map';get('toggle').hidden=!photos.length;
  get('prev').textContent=map?'−':'‹';get('next').textContent=map?'+':'›';
  get('prev').setAttribute('aria-label',map?'Zoom out':'Previous photo');
  get('next').setAttribute('aria-label',map?'Zoom in':'Next photo');
  get('prev').disabled=map&&scale===1;get('next').disabled=map&&scale===6;
  guide.querySelector('footer span').textContent=label+(map?' · '+scale+'×':' · '+(idx+1)+' / '+photos.length);
 }
 function step(delta){
  if(map){
   const old=scale;
   scale=Math.max(1,Math.min(6,old+delta));
   const x=(vp.scrollLeft+vp.clientWidth/2)/old,y=(vp.scrollTop+vp.clientHeight/2)/old;
   draw();vp.scrollTo(x*scale-vp.clientWidth/2,y*scale-vp.clientHeight/2);
  }else{idx=(idx+delta+photos.length)%photos.length;draw();}
 }
 get('home').onclick=()=>location.reload();
 get('toggle').onclick=()=>{map=!map;scale=1;draw();};
 get('prev').onclick=()=>step(-1);get('next').onclick=()=>step(1);
 guide.onkeydown=e=>{
  const forward=e.key==='ArrowRight'||e.key==='+',back=e.key==='ArrowLeft'||e.key==='-';
  if((forward||back)&&(!map||e.key.length===1)){e.preventDefault();step(forward?1:-1);}
 };
 document.body.append(guide);
 document.getElementById('loading-view').close();
 draw();get('toggle').focus({preventScroll:true});
}
