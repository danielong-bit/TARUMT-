import {loadingMarkup} from '../loading-screen.mjs';
import crest from '../assets/gate-tar-umt.webp?inline';
import {icon,control} from './icons.mjs';
export {icon,control,chip} from './icons.mjs';
export function setupUI(root){
 root.innerHTML=`
 <header>
  <button id="oa-brand" aria-label="返回校园开场视角"><img src="${crest}" alt="TAR UMT"><span>吉隆坡主校区<small>KUALA LUMPUR</small></span></button>
  <div class="oa-tools">
   <div>${control('day','sun','日间模式')}${control('night','moon','夜间模式')}</div>
   ${control('more','more','更多选项')}
  </div>
 </header>
 <div id="oa-stage" aria-label="可拖动的三维校园地图" tabindex="0">
  <div id="oa-pins"></div><i id="oa-here" aria-label="当前位置" hidden></i>
 </div>
 <div class="oa-search">
  <label>${icon('search')}<input id="oa-query" placeholder="搜索地点" aria-label="搜索建筑、场所" autocomplete="off"><kbd>/</kbd>${control('clear','close','清空搜索')}</label>
  ${control('layers','layers','地图图层')}
 </div>
 <aside id="oa-panel" hidden></aside>
 <button id="oa-compass" title="指向正北" aria-label="指向正北"><span>N</span><i></i></button>
 <div class="oa-rail">
  ${control('locate','target','回到当前位置')}
  ${control('flat','','切换平面图','2D')}
  <div>${control('plus','plus','放大')}${control('minus','minus','缩小')}</div>
 </div>
 <a class="oa-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
 <nav aria-label="校园探索">
  ${control('home','map','全校视角 · X','全校')}
  ${control('start','walk','从正门步行','<span>从正门步行</span>'+icon('arrow'))}
  ${control('tour','path','漫游导览','导览')}
 </nav>
 <div id="oa-dock" hidden></div><div id="oa-draft" hidden>本机草稿</div>
 <div id="oa-wait" class="campus-loading-screen" aria-label="校园加载" hidden>${loadingMarkup(crest,{lang:'zh'})}${control('cancel','close','取消进入','取消进入')}</div>
 `;
 const tools=[['tour','walk','步行漫游','#11997a'],['nav','path','路线导航','#176fd4'],['weather','sun','光影天气','#ea9129'],['flight','flight','虚拟航拍','#8457cb'],['editor','edit','模型编辑','#be4c72'],['album','photo','校园相册','#357495']];
 for(const [id,k,label,tone] of tools){
  const b=document.createElement('button');b.id='oa-tool-'+id;b.dataset.tool=id;
  b.style.setProperty('--tone',tone);b.innerHTML='<i>'+icon(k)+'</i>'+label;
  root.querySelector('#oa-dock').append(b);
 }
}
