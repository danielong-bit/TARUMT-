// One loading identity for boot, the overview-to-walk handoff and first frame.
// The seven stages are milestones, not estimated elapsed-time percentages.
const stages=Object.freeze({
 'Entering campus…':[0,'正在进入校园…'],
 'Loading buildings…':[1,'正在载入建筑…'],
 'Loading streets…':[2,'正在载入道路…'],
 'Preparing terrain…':[3,'正在整理地形…'],
 'Loading Jalan Malinja…':[4,'正在载入周边环境…'],
 'Preparing campus views…':[5,'正在准备步行视角…'],
 'Preparing graphics…':[6,'正在准备图形渲染…'],
 'Campus ready':[7,'校园已就绪']
});
export function loadingStage(message){
 const s=stages[message];
 return s?{step:s[0],total:7,en:message,zh:s[1]}:null;
}
const pad=n=>String(n).padStart(2,'0');
export function loadingMarkup(logo,{lang='en'}={}){
 const zh=lang==='zh';
 return `<div class="campus-loading-panel">
  <span class="campus-loading-kicker">KUALA LUMPUR · SETAPAK</span>
  <div class="campus-loading-logo"><img src="${logo}" alt="TAR UMT"></div>
  <strong class="campus-loading-title">THE LIVING CAMPUS</strong>
  <div class="campus-loading-rule" aria-hidden="true"></div>
  <div class="campus-loading-row"><span class="campus-loading-status" role="status">${zh?'正在进入校园…':'Opening campus…'}</span><span class="campus-loading-step" aria-hidden="true">00 / 07</span></div>
  <progress max="7" value="0" aria-label="${zh?'校园加载阶段':'Campus loading stages'}"></progress>
  <span class="campus-loading-note">${zh?'正在准备虚拟校园 · 请稍候':'Preparing your virtual campus · Please wait'}</span>
 </div>`;
}
export function updateLoading(box,message,{lang='en',reset=false}={}){
 if(!box)return;
 const s=loadingStage(message),status=box.querySelector('.campus-loading-status');
 if(status)status.textContent=s?(lang==='zh'?s.zh:s.en):message;
 if(!s)return;
 const progress=box.querySelector('progress'),label=box.querySelector('.campus-loading-step');
 if(!progress)return;
 const step=reset?s.step:Math.max(Number(progress.value)||0,s.step);
 progress.value=step;progress.max=s.total;
 progress.setAttribute('aria-valuetext',lang==='zh'?`第 ${step} / ${s.total} 阶段`:`Stage ${step} of ${s.total}`);
 if(label)label.textContent=`${pad(step)} / ${pad(s.total)}`;
}
export function dismissBoot(box,reduce=false){
 if(!box||box.hidden||box.dataset.dismissed)return;
 box.dataset.dismissed='true';box.inert=true;
 if(reduce||!box.animate){box.hidden=true;return;}
 const animation=box.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out'});
 animation.onfinish=animation.oncancel=()=>{box.hidden=true;};
}
