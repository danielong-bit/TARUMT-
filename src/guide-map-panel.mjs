import {spotFooter} from './contribute/dialog.mjs';
import {findSpot} from './contribute/landmarks.mjs';
// Native controls and SVG interaction, no external map services or runtime assets required.
import {campusImage} from './loading/loading.mjs';
import {cardPreviews,clampView,layoutLabels,zoomAt} from './guide-atlas.mjs';
export function atlasTools({dialog,svg,list,head,top,mapPane,body,last,note,disclaimer,credits,playerNote,notice,dom,create,frames,groups,arrive,previews={},previewBase='',referenceUrl='',onBrowse,onOpen}){
 const button=(name,title,cls='')=>{const b=dom('button',cls,name);b.type='button';b.setAttribute('aria-label',title);b.setAttribute('title',title);return b;};
 const bar=dom('div','atlas-toolbar'),index=button('','Browse locations','atlas-index'),help=button('?','Map legend and credits','atlas-help'),zoom=dom('div','atlas-zoom'),plus=button('+','Zoom in'),minus=button('−','Zoom out'),reset=button('','Fit district'),north=dom('span','atlas-north','N');
 function icon(d){
  const svg=create('svg',{width:17,height:17,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.9,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true});
  svg.append(create('path',{d}));return svg;
 }
 index.append(icon('M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11'),dom('span',null,'Places'));
 reset.append(icon('M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5'));
 const compass=dom('div','atlas-compass'),compassSvg=create('svg',{viewBox:'0 0 64 64','aria-hidden':true});
 compassSvg.append(create('circle',{cx:32,cy:32,r:25,class:'atlas-compass-ring'}),create('path',{d:'M32 10 39 38 32 34 25 38Z',class:'atlas-compass-needle'}),create('path',{d:'M32 54 25 26 32 30 39 26Z',class:'atlas-compass-tail'}));
 compass.append(dom('span','atlas-compass-n','N'),compassSvg);mapPane.append(compass);
 const mapHint=dom('div','atlas-map-hint'),search=dom('label','atlas-search'),input=dom('input');
 input.type='search';input.placeholder='Find a place';input.setAttribute('aria-label','Find a place on this campus');
 search.append(icon('M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0'),input);
 const results=dom('div','atlas-results'),caption=dom('span','atlas-hint-title');
 caption.setAttribute('role','status');
 mapHint.append(search,caption,results);top.append(mapHint);
 const rows=groups.map(g=>{
  const name=g.stop.mapLabel??g.stop.label;
  const row=button('','Show '+name+' on map','atlas-result '+g.kind);
  const symbol=icon(g.icon?.getAttribute?.('d')||'');
  symbol.setAttribute('viewBox','-5 -5 10 10');symbol.setAttribute('stroke-width',.88);
  row.append(symbol,dom('span',null,name),icon('M9 6l6 6-6 6'));results.append(row);
  row.addEventListener('click',()=>{
   if(!reference.hidden)showReference(false);
   focusGroup(g);
  });
  return {row,g,terms:[name,g.stop.label,...(g.stop.visits??[]).map(n=>n.label)].join(' ').toLowerCase()};
 });
 function filterPlaces(){
  const q=input.value.trim().toLowerCase();let count=0;
  for(const {row,g,terms} of rows){
   row.hidden=g.pin.style.display==='none'||!terms.includes(q);
   if(!row.hidden)count++;
  }
  results.scrollTop=0;
  caption.textContent=!q?'Landmarks':count?count+(count===1?' place':' places'):'No places found on this campus';
 }
 input.addEventListener('input',filterPlaces);
 input.addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();rows.find(r=>!r.row.hidden)?.row.click();}
  if(e.key==='Escape'&&input.value){e.preventDefault();e.stopPropagation();input.value='';filterPlaces();}
 });
 const key=dom('div','atlas-mini-key');
 for(const [kind,label] of [['road','Road'],['walk','Footpath'],['facility','Building'],['parking','Parking'],['water','Swimming pool']]){
  const row=dom('span','atlas-mini-row');row.append(dom('i','atlas-mini-swatch '+kind),dom('span',null,label));key.append(row);
 }
 const refButton=button('','Official campus map','atlas-ref-toggle'),reference=dom('section','atlas-reference');
 refButton.append(icon('M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15'),dom('span',null,'Original map'));
 reference.hidden=true;reference.id='atlas-official-reference';reference.setAttribute('aria-label','University original map');refButton.setAttribute('aria-controls',reference.id);
 let refZoom=1;const refScroll=dom('div','atlas-reference-scroll'),refImage=dom('img'),refHead=dom('header','atlas-reference-head');
 refScroll.tabIndex=0;refScroll.setAttribute('aria-label','Official map image, scroll to explore');refImage.alt='Official TAR UMT Kuala Lumpur main campus location map, July 2026';refImage.loading='lazy';
 const refTitle=dom('div','atlas-reference-title');refTitle.append(dom('span','atlas-card-kicker','TAR UMT · OFFICIAL REFERENCE'),dom('h3',null,'Original campus map'));
 const refFit=button('Fit','Fit official map'),refPlus=button('+','Zoom official map in'),refMinus=button('−','Zoom official map out'),refClose=button('Close','Close official map'),refButtons=dom('div','atlas-reference-buttons');
 refButtons.append(refMinus,refPlus,refFit,refClose);refHead.append(refTitle,refButtons);refScroll.append(refImage);reference.append(refHead,refScroll,dom('p','atlas-reference-note','Official schematic supplied by the player · July 2026. Use the game atlas to teleport.'));
 if(referenceUrl){refButton.setAttribute('aria-expanded','false');body.append(reference);}
 function setRefZoom(k){refZoom=Math.min(3,Math.max(1,k));refImage.style.width=(refZoom*100)+'%';refImage.classList.toggle('fit',refZoom===1);refPlus.disabled=refZoom>=3;refMinus.disabled=refZoom<=1;}
 function showReference(show){reference.hidden=!show;refButton.setAttribute('aria-expanded',String(show));if(show){if(!refImage.src)campusImage(refImage,referenceUrl);hideCard();toggle(index,drawer,false);toggle(help,about,false);setRefZoom(1);refScroll.scrollTop=refScroll.scrollLeft=0;refClose.focus();}else refButton.focus();}
 refButton.addEventListener('click',()=>showReference(reference.hidden));refClose.addEventListener('click',()=>showReference(false));refFit.addEventListener('click',()=>setRefZoom(1));refPlus.addEventListener('click',()=>setRefZoom(refZoom*1.4));refMinus.addEventListener('click',()=>setRefZoom(refZoom/1.4));
 const drawer=dom('section','atlas-drawer'),about=dom('section','atlas-about'),card=dom('section','atlas-card');
 const property=(b,p,id)=>{p.hidden=true;p.id=id;b.setAttribute('aria-controls',id);b.setAttribute('aria-expanded','false');};
 const toggle=(b,p,show)=>{p.hidden=!show;b.setAttribute('aria-expanded',String(show));};
 property(index,drawer,'atlas-directory');property(help,about,'atlas-information');
 drawer.setAttribute('aria-label','Campus places');about.setAttribute('aria-label','Map legend and credits');
 const heading=dom('div','atlas-sheet-head'),dTitle=dom('h3',null,'Places'),dClose=button('×','Close directory'),aHead=dom('div','atlas-sheet-head'),aClose=button('×','Close map information');
 heading.append(dTitle,dClose);drawer.append(heading,list);aHead.append(dom('h3',null,'Map key'),aClose);
 about.append(aHead,key,note,dom('p','atlas-instructions','Scroll to zoom and drag to pan. With the map focused, use the arrow keys to move, + or − to zoom and Home to reset.'),disclaimer);if(credits)about.append(credits);
 const cardClose=button('×','Close place details','atlas-card-close'),thumb=dom('div','atlas-thumb'),kicker=dom('span','atlas-card-kicker'),title=dom('h3','atlas-card-title'),sub=dom('p','atlas-card-sub'),chips=dom('div','atlas-chips'),go=button('Teleport','Teleport','atlas-teleport');
 card.hidden=true;card.setAttribute('role','region');card.setAttribute('aria-label','Place details');card.append(cardClose,thumb,kicker,title,sub,chips,go);
 zoom.append(plus,minus,reset,north);bar.append(index);if(referenceUrl)bar.append(refButton);bar.append(help);top.append(bar);body.append(drawer,about,card);mapPane.append(zoom);
 let district='west',view={k:1,cx:0,cy:0},selected=null,activeNode=null,drag=null,suppressClick=0,hover=null,thumbId=0;
 function hideCard(refocus=false){svg.classList.toggle('show-malinja',false);if(selected){selected.pin.setAttribute('aria-expanded','false');selected.pin.classList.toggle('selected',false);if(refocus)selected.pin.focus?.();}selected=null;activeNode=null;card.hidden=true;clearTimeout(hover);}
 function showDrawer(show){if(!reference.hidden)showReference(false);hideCard();toggle(help,about,false);toggle(index,drawer,show);if(show)onBrowse?.();else index.focus?.();}
 index.addEventListener('click',()=>showDrawer(drawer.hidden));dClose.addEventListener('click',()=>showDrawer(false));
 function showHelp(show){if(!reference.hidden)showReference(false);hideCard();toggle(index,drawer,false);toggle(help,about,show);if(!show)help.focus?.();}
 help.addEventListener('click',()=>showHelp(about.hidden));aClose.addEventListener('click',()=>showHelp(false));
 let pinDistrict,pinScale,pinExpanded,lastBox;
 function writeView(panOnly=false){
  const [, ,w,h]=frames[district],width=w/view.k,height=h/view.k;
  const box=[view.cx-width/2,view.cy-height/2,width,height].join(' ');
  // A pan moves the entire SVG, including every pin. Avoid forcing a layout
  // read and rerunning collision placement for each pointer event.
  if(panOnly){
   if(box!==lastBox)svg.setAttribute('viewBox',lastBox=box);
   return;
  }
  const ch=svg.clientHeight,cw=svg.clientWidth;
  const vbScale=ch>0&&cw>0?Math.min(ch/h,cw/w):1.4;
  // Keep text legible when a whole district fits in a phone viewport.
  // Lay out labels at the same scale as their pins so collisions still count.
  const pinSize=Math.max(1.85,Math.min(2.25,2.05/vbScale+0.65))/1.6;
  const scale=Math.max(pinSize,Math.min(2.7,1.62/vbScale))/view.k;
  const expanded=view.k>=1.55;
  if(box!==lastBox)svg.setAttribute('viewBox',lastBox=box);
  plus.disabled=view.k>=4.999;minus.disabled=view.k<=1.001;north.textContent=(Math.round(view.k*100)/100)+'×';svg.classList.toggle('atlas-detailed',view.k>=1.8);
  if(district===pinDistrict&&scale===pinScale&&expanded===pinExpanded){positionCard();return;}
  pinDistrict=district;pinScale=scale;pinExpanded=expanded;
  const visible=groups.filter(g=>g.pin.style.display!=='none'),labels=layoutLabels(visible,scale,expanded);
  for(const g of visible){
   g.pin.setAttribute('transform','translate('+g.x+' '+g.y+') scale('+scale+')');
   const p=labels.get(g.stop.id);
   g.pin.classList.toggle('atlas-minor',!expanded&&!p);
   g.label.classList.toggle('atlas-label-visible',!!p);g.label.style.display=p?'':'none';if(p){g.label.setAttribute('x',p[0]);g.label.setAttribute('y',p[1]);}
  }
  positionCard();
 }
 function positionCard(){
  if(card.hidden||!selected||!body.clientWidth)return;
  const r=body.getBoundingClientRect(),c=selected.dot.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight,midX=(c.left+c.right)/2-r.left,midY=(c.top+c.bottom)/2-r.top;
  const right=midX+18,left=midX-18-w,preferred=right+w<=r.width-14?right:left;
  let x=Math.max((svg.offsetLeft||0)+12,Math.min(r.width-w-12,preferred)), y=Math.max(12,Math.min(r.height-h-12,midY-h*.45));
  // Do not cover Resume, district toggles, or the directory while their sheet is open.
  const chrome=[head.querySelector('form'),head.querySelector('h2'),dialog.querySelector('.guide-regions'),bar].filter(Boolean);
  for(const el of chrome){
   const q=el.getBoundingClientRect(),l=q.left-r.left-6,t=q.top-r.top-6,right=q.right-r.left+6,bottom=q.bottom-r.top+6;
   if(x<right&&x+w>l&&y<bottom&&y+h>t){
    if(bottom+h<=r.height-12)y=bottom;
    else if(l>=w+12)x=l-w;
   }
  }
  card.style.left=Math.round(x)+'px';card.style.top=Math.round(y)+'px';
 }
 function localThumb(g){
  const pic=create('svg',{viewBox:[g.x-38,g.y-21.375,76,42.75].join(' '),'aria-label':'Game map detail for '+g.stop.label,role:'img'});
  // A truthful crop of this same game map when there is no photographic capture for the location.
  for(const path of svg.querySelectorAll?.('.guide-relief, .atlas-drive-apron, .atlas-building, .atlas-facility-area, .atlas-parking, .atlas-walk-surface, .atlas-road-casing, .atlas-garden-area, .atlas-track, .atlas-water, .guide-path, .atlas-lane, .atlas-field, .atlas-field-mark, .atlas-pool-lane, .atlas-court, .atlas-court-mark, defs')??[])pic.append(path.cloneNode(true));
  pic.append(create('circle',{cx:g.x,cy:g.y,r:3.2,class:'atlas-detail-target'}));thumb.append(pic,dom('span','atlas-preview-tag','MAP DETAIL'));
 }
 function drawThumb(g,node){
  const token=++thumbId;thumb.replaceChildren();const urls=cardPreviews(g.stop,node,previews,previewBase);
  function load(i){if(thumbId!==token)return;thumb.replaceChildren();if(!urls[i])return localThumb(g);
   const img=dom('img');img.alt=(urls[i].exact?'In-game arrival view · '+node.label:'Area view · '+g.stop.label);img.decoding='async';img.addEventListener('error',()=>load(i+1),{once:true});campusImage(img,urls[i].url);
   thumb.append(img,dom('span','atlas-preview-tag',urls[i].exact?'IN-GAME VIEW':'AREA VIEW'));}
  load(0);
 }
 function choose(g,node,refresh=true){
  activeNode=node??null;sub.textContent=node?.detail||g.stop.detail||'Marked on the campus map';go.disabled=!node;go.hidden=!node;
  go.textContent=node?'Teleport':'Map only';go.setAttribute('aria-label',node?'Teleport to '+node.label:'No arrival is available');
  for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.key===node?.key));
  const spot=findSpot(g.stop);
  spotFooter(card,spot);
  if(spot.status==='unmapped')go.hidden=true;
  if(refresh)drawThumb(g,node);positionCard();
 }
 function showCard(g,keyboard=false){
  if(selected===g){if(keyboard)go.disabled?cardClose.focus():go.focus();return;}
  hideCard();toggle(index,drawer,false);toggle(help,about,false);selected=g;g.pin.classList.toggle('selected',true);g.pin.setAttribute('aria-expanded','true');
  const s=g.stop;svg.classList.toggle('show-malinja',/^(Jalan Malinja|Taman Bunga Raya|CITC|Yum Yum)$/.test(s.label));title.textContent=s.mapLabel??s.label;kicker.textContent=(district==='west'?'WEST':'EAST')+' CAMPUS  /  '+(g.kind==='pool'?'AQUATICS':g.kind.toUpperCase());
  chips.replaceChildren();if(s.visits.length>1)for(const n of s.visits){const b=button(n.label===s.label?n.detail:n.label.replace(s.label+' · ',''),n.label);b.dataset.key=n.key;b.addEventListener('click',()=>choose(g,n));chips.append(b);}
  card.hidden=false;choose(g,s.visits[0]);if(keyboard)(go.disabled?cardClose:go).focus();
 }
 cardClose.addEventListener('click',()=>hideCard(true));go.addEventListener('click',()=>{if(activeNode)arrive(activeNode);});
 function attach(g){
  g.pin.addEventListener('click',e=>{if(Date.now()<suppressClick)return;e.stopPropagation?.();showCard(g);});
  g.pin.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();showCard(g,true);}});
  g.pin.addEventListener('pointerenter',e=>{if(!drag&&e.pointerType==='mouse'&&(!selected||card.hidden))hover=setTimeout(()=>showCard(g),260);});
  g.pin.addEventListener('pointerleave',()=>clearTimeout(hover));
 }
 const point=(e)=>{const m=svg.getScreenCTM?.();if(!m)return [view.cx,view.cy];return [(e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d];};
 function scale(f,p){hideCard();view=zoomAt(view,frames[district],f,...(p??[]));writeView();}
 plus.addEventListener('click',()=>scale(1.35));minus.addEventListener('click',()=>scale(1/1.35));
 function setRegion(reg){if(!reference.hidden)showReference(false);district=reg;input.value='';filterPlaces();const [l,t,w,h]=frames[reg];view={k:1,cx:l+w/2,cy:t+h/2};hideCard();if(dialog.open)writeView();}
 reset.addEventListener('click',()=>setRegion(district));
 svg.addEventListener('wheel',e=>{if(!e.deltaY)return;e.preventDefault();scale(Math.exp(-Math.max(-240,Math.min(240,e.deltaY))*.003),point(e));},{passive:false});
 svg.addEventListener('pointerdown',e=>{if(e.button!==0||e.target?.closest?.('.atlas-pin')||!e.isPrimary)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:view.cx,cy:view.cy,m:svg.getScreenCTM(),moved:false};svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!drag.m)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)<4&&!drag.moved)return;drag.moved=true;hideCard();
  view=clampView(frames[district],{k:view.k,cx:drag.cx-dx/drag.m.a,cy:drag.cy-dy/drag.m.d});writeView(true);});
 const end=e=>{if(drag?.id!==e.pointerId)return;if(drag.moved)suppressClick=Date.now()+160;drag=null;};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);svg.addEventListener('lostpointercapture',end);
 svg.addEventListener('click',e=>{if(Date.now()>=suppressClick&&!e.target?.closest?.('.atlas-pin'))hideCard();});
 svg.addEventListener('keydown',e=>{
  if(!['+','=','-','_','Home','ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key))return;
  e.stopPropagation();e.preventDefault();if(e.key==='Home')return setRegion(district);if('+-=_'.includes(e.key))return scale('=+'.includes(e.key)?1.35:1/1.35);
  hideCard();const d=26/view.k;view=clampView(frames[district],{k:view.k,cx:view.cx+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),cy:view.cy+d*((e.key==='ArrowDown')-(e.key==='ArrowUp'))});writeView(true);
 });
 dialog.addEventListener('cancel',e=>{if(!reference.hidden){e.preventDefault();showReference(false);}else if(!card.hidden){e.preventDefault();hideCard(true);}else if(!drawer.hidden){e.preventDefault();showDrawer(false);}else if(!about.hidden){e.preventDefault();showHelp(false);}});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(dialog.open)writeView();}).observe(svg);
 function focusGroup(group,key){
  view=clampView(frames[district],{k:2.25,cx:group.x,cy:group.y});
  writeView();showCard(group);
  const node=key?group.stop.visits.find(n=>n.key===key):group.stop.visits[0];
  if(activeNode!==node)choose(group,node);
  // Focus Close, so a second Enter cannot accidentally teleport.
  cardClose.focus({preventScroll:true});
  return true;
 }
 function focusVisit(key){
  const group=groups.find(g=>g.stop.visits.some(n=>n.key===key));
  return group?focusGroup(group,key):false;
 }
 return {attach,setRegion,focusVisit,opened(visitKey){reference.hidden=true;refButton.setAttribute('aria-expanded','false');toggle(index,drawer,false);toggle(help,about,false);hideCard();onOpen?.();if(!visitKey||!focusVisit(visitKey))writeView();},closed(){reference.hidden=true;refButton.setAttribute('aria-expanded','false');clearTimeout(hover);hideCard();}};
}
