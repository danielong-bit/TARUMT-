import {controlPanel} from '../controls-panel.mjs';
import crest from '../assets/gate-tar-umt.webp?inline';
import {icon,control} from './icons.mjs';
export {icon,control,chip} from './icons.mjs';
export function setupUI(root){
 root.innerHTML=`
 <header>
  <button id="oa-brand" type="button" aria-label="Return to TAR UMT Kuala Lumpur campus overview"><img src="${crest}" alt="TAR UMT" width="716" height="209" draggable="false"><span class="oa-brand-campus">KL CAMPUS</span></button>
  <div class="oa-tools">
   ${control('lighting','clock','Time of day')}
   <div id="oa-lights" hidden>${control('auto','clock','Auto · Malaysia time','Auto')}${control('day','sun','Day','Day')}${control('dusk','sunset','Afterglow','Afterglow')}${control('night','moon','Night','Night')}</div>
   ${control('more','more','More options')}
  </div>
 </header>
 <div id="oa-stage" aria-label="Draggable 3D campus map" tabindex="0">
  <div id="oa-pins"></div><i id="oa-here" aria-label="Current location" hidden></i>
 </div>
 <div class="oa-search">
  <label>${icon('search')}<input id="oa-query" placeholder="Search places" aria-label="Search buildings and places" autocomplete="off"><kbd>/</kbd>${control('clear','close','Clear search')}</label>
  ${control('layers','layers','Map layers')}
 </div>
 ${control('friends','friends','Play with friends','<span>Friends</span>')}
 <aside id="oa-panel" hidden></aside>
 <button id="oa-compass" title="Face north" aria-label="Face north"><span>N</span><i></i></button>
 <div class="oa-rail">
  ${control('locate','target','Go to current location')}
  ${control('flat','','Switch to 2D map','2D')}
  <div>${control('plus','plus','Zoom in')}${control('minus','minus','Zoom out')}</div>
 </div>
 <a class="oa-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
 <nav aria-label="Explore campus">
  ${control('home','map','Campus overview · X','Campus')}
  ${control('start','walk','Walk from Gate 1','<span>Walk from Gate 1</span>'+icon('arrow'))}
  ${control('tour','path','Guided tour','Tour')}
 </nav>
 <div id="oa-dock" hidden></div><div id="oa-draft" hidden>Local draft</div>
 <div id="oa-wait" role="status" hidden><span></span>${control('cancel','close','Cancel entry')}</div>
 `;
 controlPanel(root.querySelector('#oa-lighting'),root.querySelector('#oa-lights'));
 root.querySelector('#oa-friends').hidden=!document.querySelector('meta[name="campus-friends"][content="enabled"]');
 const tools=[['tour','walk','Walking tours','#11997a'],['nav','path','Directions','#176fd4'],['weather','sun','Lighting &amp; weather','#ea9129'],['flight','flight','Aerial flight','#8457cb'],...(__OWNER__?[['admin','edit','Owner studio','#be4c72']]:[]),['album','photo','Campus album','#357495']];
 for(const [id,k,label,tone] of tools){
  const b=document.createElement('button');b.id='oa-tool-'+id;b.dataset.tool=id;
  b.style.setProperty('--tone',tone);b.innerHTML='<i>'+icon(k)+'</i>'+label;
  root.querySelector('#oa-dock').append(b);
 }
}
