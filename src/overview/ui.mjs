import crest from '../assets/gate-tar-umt.webp?inline';
import aerial from '../assets/overview.webp?inline';

const icons={
 map:'M12 2 3 7v10l9 5 9-5V7L12 2Zm0 20V12m-9-5 9 5 9-5m-13.5-2.5 9 5',
 path:'M6 4a2.5 2.5 0 1 0 .1 0M8.5 6.5H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8M18 16a2.5 2.5 0 1 0 .1 0',
 stats:'M4 20v-6m5 6V9m5 11v-8m5 8V5M3 10l6-6 5 3 7-5',
 sun:'M12 7a5 5 0 1 0 .1 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z',
 help:'M12 2a10 10 0 1 0 .1 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01',
 full:'M14 4h6v6m0-6-6.5 6.5M4 14v6h6m-6 0 6.5-6.5',
 close:'M6 6l12 12M6 18 18 6',search:'M10 3a7 7 0 1 0 .1 0m5 12 6 6',
 layers:'M2 8 12 3 22 8 12 13Z M2 12l10 5 10-5M2 16l10 5 10-5',
 target:'M12 4a8 8 0 1 0 .1 0M12 1v5m0 12v5M1 12h5m12 0h5M12 10a2 2 0 1 0 .1 0',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 office:'M3 21h18M5 21V3h10v18m0-11h4v11M8 7h.3m3.4 0h.3M8 11h.3m3.4 0h.3M8 15h.3m3.4 0h.3',
 study:'M1.5 9 12 4l10.5 5L12 14ZM6 12v5q6 4 12 0v-5m3-2v6',
 book:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 hall:'M2 9 12 3 22 9H2Zm1 12h18M5 11v7m5-7v7m4-7v7m5-7v7M2 19h20',
 sport:'M12 2a10 10 0 1 0 .1 0ZM3 9q9 2 12 12M8 3q6 7 13 7M4 18 19 4',
 food:'M4 3v6q0 3 3 3t3-3V3m-3 0v18M17 21V3q-4 2-4 10h4',
 park:'M12 2 6 10h3l-6 7h18l-6-7h3L12 2Zm0 15v5',
 gate:'M3 21V5l9-2 9 2v16M7 21V9h10v12M1 21h8m6 0h8',
 home:'M3 11 12 3l9 8m-16-1v11h14V10m-9 11v-7h4v7',
 bus:'M5 18V5q0-2 7-2t7 2v13H5Zm0-6h14m-11 3h.1m8 0h.1M7 18v3m10-3v3',
 edit:'M13 4H5a2 2 0 0 0-2 2v13q0 2 2 2h13q2 0 2-2v-7M10 14l.5-3L19 2.5l3 3L13 14l-3 .5ZM17 5l3 3',
 photo:'M17 3h5m-2.5-2.5v5M13 4H4q-2 0-2 2v13q0 2 2 2h15q2 0 2-2V9M2 17l6-6 5 5 3-3 5 5M13 8h.1',
 flight:'M2 11 22 2l-9 20-2-9-9-2zm9 2L22 2',
 walk:'M13 2a1.8 1.8 0 1 0 .1 0M6 12l2-4 5-1 3 5 3 1M13 7l-2 7 4 3 2 5m-7-10-2 6-4 4',
 check:'M4 12l5 5L20 6',undo:'M9 4 3 10l6 6m-6-6h11q7 0 7 6v3',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',arrow:'M9 6l6 6-6 6'
};
export const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
export const control=(id,k,label,content='')=>'<button type="button" id="oa-'+id+'" aria-label="'+label+'" title="'+label+'">'+(k?icon(k):'')+content+'</button>';
export const chip=p=>'<i class="oa-chip oa-'+p.kind+'">'+icon(p.kind)+'</i>';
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
 <div class="oa-strip" aria-label="热门地点"></div>
 <div id="oa-wait" role="status" hidden><span></span>${control('cancel','close','取消进入')}</div>
 `;
 const featured=[['','校园全景',aerial],['gate-1','正门'],['arena-roof','Arena',previews['arena-sign']],['library','图书馆'],['rimba','The Rimba'],['yum-yum','Yum Yum'],['swimming-pool','游泳池']];
 for(const [key,title,src=previews[key]] of featured){
  const btn=document.createElement('button');btn.dataset.stop=key;
  btn.innerHTML='<img alt=""><span>'+title+'</span><i>'+icon('check')+'</i>';
  btn.firstChild.src=src;root.querySelector('.oa-strip').append(btn);
 }
}
