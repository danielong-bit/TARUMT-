import crest from '../assets/gate-tar-umt.webp?inline';
import aerial from '../assets/overview.webp?inline';

import {icon,control} from './icons.mjs';
export {icon,control,chip} from './icons.mjs';
export function setupUI(root,previews){
 root.innerHTML=`
 <header>
  <button id="oa-brand" aria-label="回到校园总览"><img src="${crest}" alt="TAR UMT"><span>吉隆坡主校区<small>KUALA LUMPUR</small></span></button>
  <nav>${control('home','map','校园总览','校园总览')}${control('tour','path','漫游导览','漫游导览')}${control('stats','stats','校园数据','校园数据')}</nav>
  <div class="oa-tools"><div>${control('day','sun','日间模式')}${control('night','moon','夜间模式')}</div>${control('help','help','操作帮助')}${control('full','full','全屏')}</div>
 </header>
 <div id="oa-stage" aria-label="可拖动的三维校园地图" tabindex="0">
  <div id="oa-pins"></div><i id="oa-here" aria-label="当前位置" hidden></i>
 </div>
 <div class="oa-search">
  <label>${icon('search')}<input id="oa-query" placeholder="搜索建筑、场所" aria-label="搜索建筑、场所" autocomplete="off"><kbd>/</kbd>${control('clear','close','清空搜索')}</label>
  ${control('layers','layers','地图图层')}
 </div>
 <aside id="oa-panel" hidden></aside>
 <button id="oa-compass" title="指向正北" aria-label="指向正北"><span>N</span><i></i></button>
 <div class="oa-rail">
  ${control('fix','edit','地图纠错')}
  ${control('locate','target','回到当前位置')}
  ${control('flat','','切换平面图','2D')}
  <div>${control('plus','plus','放大')}${control('minus','minus','缩小')}</div>
 </div>
 <a class="oa-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
 <div class="oa-strip" aria-label="热门地点"></div>
 <div id="oa-dock" hidden></div><div id="oa-draft" hidden>本机草稿</div>
 <div id="oa-wait" role="status" hidden><span></span>${control('cancel','close','取消进入')}</div>
 `;
 const tools=[['tour','walk','步行漫游','#11997a'],['nav','path','路线导航','#176fd4'],['weather','sun','光影天气','#ea9129'],['flight','flight','虚拟航拍','#8457cb'],['editor','edit','模型编辑','#be4c72'],['album','photo','校园相册','#357495']];
 for(const [id,k,label,tone] of tools){
  const b=document.createElement('button');b.id='oa-tool-'+id;b.dataset.tool=id;
  b.style.setProperty('--tone',tone);b.innerHTML='<i>'+icon(k)+'</i>'+label;
  root.querySelector('#oa-dock').append(b);
 }
 const featured=[['','校园全景',aerial],['gate-1','1 号门 · 正门'],['arena-roof','Arena',previews['arena-sign']],['library','图书馆'],['rimba','The Rimba'],['yum-yum','Yum Yum'],['swimming-pool','游泳池']];
 for(const [key,title,src=previews[key]] of featured){
  const btn=document.createElement('button');btn.dataset.stop=key;
  btn.innerHTML='<img alt=""><span>'+title+'</span><i>'+icon('check')+'</i>';
  btn.firstChild.src=src;root.querySelector('.oa-strip').append(btn);
 }
}
