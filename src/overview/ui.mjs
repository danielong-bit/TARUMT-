import {mountNews} from '../notices.mjs';
import {controlPanel} from '../controls-panel.mjs';
import crest from '../assets/gate-tar-umt.webp?inline';
import {icon,control} from './icons.mjs';
export {icon,control,chip} from './icons.mjs';
export function setupUI(root){
 root.innerHTML=`
 <header>
  <button id="oa-brand" type="button" aria-label="Return to TAR UMT Kuala Lumpur campus overview"><i class="campus-crest"><img src="${crest}" alt="" width="716" height="209" draggable="false"></i><strong>TAR UMT<span class="oa-brand-campus">Kuala Lumpur Campus</span></strong></button>
  <div class="oa-tools">
   <button type="button" id="oa-notices" aria-label="Campus updates" title="Campus updates"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4zM10 20q2 3 4 0M12 2v1"/></svg></button>
   ${control('lighting','clock','Time of day')}
   <div id="oa-lights" hidden>${control('auto','clock','Auto · Malaysia time','Auto')}${control('day','sun','Day','Day')}${control('dusk','sunset','Afterglow','Afterglow')}${control('night','moon','Night','Night')}</div>
   ${control('more','more','Campus menu','Menu')}
  </div>
 </header>
 <div id="oa-stage" aria-label="Draggable 3D campus map" tabindex="0">
  <div id="oa-pins"></div><i id="oa-here" aria-label="Current location" hidden></i>
 </div>
 <div class="oa-search">
  <label>${icon('search')}<input id="oa-query" placeholder="Search places" aria-label="Search buildings and places" autocomplete="off"><kbd>/</kbd>${control('clear','close','Clear search')}</label>
  ${control('layers','layers','Map layers')}
 </div>
 ${control('friends','friends','Single player or multiplayer','<span>Multiplayer</span><output aria-label="Public players online"></output>')}
 <aside id="oa-panel" hidden></aside>
 <button id="oa-compass" title="Face north" aria-label="Face north"><span>N</span><i></i></button>
 <div class="oa-rail">
  ${control('locate','target','Go to current location')}
  ${control('flat','','Switch to 2D map','2D')}
  <div>${control('plus','plus','Zoom in')}${control('minus','minus','Zoom out')}</div>
 </div>
 <a class="oa-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
 <nav aria-label="Explore campus">
  ${control('home','map','Full campus view · X','Full view')}
  ${control('start','walk','Walk from Gate 1','<span>Walk from Gate 1</span>'+icon('arrow'))}
  ${control('tour','flight','Campus tours and free flight','Tours')}
 </nav>
 <div id="oa-dock" hidden></div><div id="oa-draft" hidden>Local draft</div>
 <div id="oa-wait" role="status" hidden><span></span>${control('cancel','close','Cancel entry')}</div>
 `;
 mountNews(root);
 controlPanel(root.querySelector('#oa-lighting'),root.querySelector('#oa-lights'));
 for(const id of ['more','tour']){
  const trigger=root.querySelector('#oa-'+id);
  trigger.setAttribute('aria-controls','oa-panel');trigger.setAttribute('aria-expanded','false');
 }
 root.querySelector('#oa-friends').hidden=!document.querySelector('meta[name="campus-friends"][content="enabled"]');
 const tools=[['tour','flight','Tours','#11997a'],['nav','path','Directions','#176fd4'],['weather','sun','Weather','#ea9129'],['flight','edit','Plan a flight','#8457cb'],...(__OWNER__?[['admin','edit','Studio','#be4c72']]:[]),['album','photo','Photos','#357495']];
 for(const [id,k,label,tone] of tools){
  const b=document.createElement('button');b.id='oa-tool-'+id;b.dataset.tool=id;
  b.style.setProperty('--tone',tone);b.innerHTML='<i>'+icon(k)+'</i>'+label;
  root.querySelector('#oa-dock').append(b);
 }
}
