import {icon} from './icons.mjs';
import {focusOwnerDock} from './owner-keyboard.mjs';
import './owner.css';

const states=['New','In progress','Resolved'];
const actionsList=[
 ['models','edit','Model editor'],['align','layers','Satellite alignment'],
 ['review','map','Campus plan'],['metrics','stats','Scene statistics'],['local','book','Local reports']
];
const textValue=s=>String(s??'');
const date=t=>new Date(t).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'});
const actionButton=([key,symbol,title])=>'<button type="button" data-tool="'+key+'">'+icon(symbol)+'<span>'+title+'</span></button>';
const summaries=(rows,filter,query)=>{
 const terms=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(filter==='All'||r.state===filter)&&terms.every(t=>[r.place,r.preview,r.state].some(s=>textValue(s).toLocaleLowerCase().includes(t))));
};

// The owner keeps one authenticated campus session. Quick actions stay
// available on the map; an inbox opened over the editor does not end the tool.
export function ownerWorkspace(root,activate){
 const box=document.createElement('div');
 box.id='oa-owner-dock';box.hidden=true;
 box.setAttribute('role','group');box.setAttribute('aria-label','Owner Studio shortcuts');
 box.innerHTML=[['inbox','book','Inbox'],['models','edit','Models'],['align','layers','Alignment'],
  ['review','map','Plan'],['metrics','stats','Stats'],['local','book','Local reports'],
  ['explore','walk','Explore']].map(actionButton).join('');
 for(const btn of box.querySelectorAll('button'))btn.onclick=e=>activate(btn.dataset.tool,e?.detail===0);
 root.append(box);
 return {show(on,active){
  box.hidden=!on;
  root.classList.toggle('oa-owner-workspace',on);
  for(const b of box.children)b.setAttribute('aria-pressed',String(b.dataset.tool===active));
 },focus:id=>focusOwnerDock(box,id)};
}

export function ownerPanel(actions){
 const dialog=document.createElement('dialog');
 dialog.id='owner-panel';dialog.className='oa-popup';dialog.lang='en';
 dialog.setAttribute('aria-labelledby','owner-title');
 dialog.innerHTML=`
 <header><div><small class="owner-kicker">TAR UMT · KL CAMPUS</small><h1 id="owner-title">Owner Studio <span>Private</span></h1></div>
 <button type="button" id="exit-owner" aria-label="Return to campus map">${icon('close')}</button></header>
 <div class="owner-grid">
 <aside aria-label="Owner tools"><h3>Workspace</h3>
 ${actionButton(['inbox','book','Visitor inbox'])}
 <h3>Edit campus</h3>${actionsList.slice(0,2).map(actionButton).join('')}
 <small>Model edits stay in this device's aerial draft until exported.</small>
 <h3>Inspect</h3>${actionsList.slice(2).map(actionButton).join('')}
 <hr>${actionButton(['explore','walk','Explore campus'])}${actionButton(['logout','arrow','Sign out'])}</aside>
 <main><div class="owner-bar"><div><h2>Visitor reports</h2><p>Review feedback, locate issues and track repairs.</p></div>
 <button type="button" class="owner-secondary" id="refresh-inbox">Refresh</button></div>
 <div class="owner-summary"></div>
 <label class="owner-search">${icon('search')}<input type="search" placeholder="Search reports by place or note" aria-label="Search reports" autocomplete="off"></label>
 <nav aria-label="Filter visitor reports"></nav>
 <div class="owner-notice" role="status" aria-live="polite"></div><section aria-label="Visitor reports"></section></main></div>`;
 const q=s=>dialog.querySelector(s),body=q('section'),nav=q('nav'),notice=q('.owner-notice'),search=q('input');
 document.body.append(dialog);
 q('#exit-owner').onclick=()=>dialog.close();

 const api='/api/corrections';
 let rows=[],filter='All',query='',generation=0,loaded=false,selected=null,saving=null,unreadable=0;
 let controller=null,reading=null,lastRefresh=0,refreshError=null,mutationError=null,authorized=false,deferredRefresh=false;
 const statusEpoch=new Map();
 function syncControls(){
  q('#refresh-inbox').disabled=reading?.kind==='refresh'||!!saving;
  const select=body.querySelector('select');
  if(select)select.disabled=!!saving||reading?.kind==='refresh';
 }
 function cancelRead(){
  controller?.abort();controller=null;reading=null;generation++;syncControls();
 }
 function begin(kind){
  cancelRead();controller=new AbortController();
  const token=++generation;reading={token,kind};syncControls();
  return {token,signal:controller.signal};
 }
 function finishRead(token){
  // A cancelled request may settle after a newer one has started.
  if(reading?.token!==token)return;
  reading=null;controller=null;syncControls();
 }
 const active=token=>token===generation&&dialog.open;
 const denied=error=>error?.status===401||error?.status===403;
 async function request(path='',options={}){
  const {signal,...params}=options;
  // Always retain the timeout, including browsers without AbortSignal.any().
  const attempt=new AbortController(),abort=()=>attempt.abort();
  if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,16000);
  try{
   const res=await fetch(api+path,{cache:'no-store',...params,signal:attempt.signal});
   // Authentication redirects may return HTML with a 200 response.
   if(res.redirected)throw Object.assign(Error('Inbox unavailable'),{status:401});
   if(!res.ok)throw Object.assign(new Error('Inbox request failed'),{status:res.status});
   if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Inbox unavailable');
   return await res.json();
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 }
 function add(parent,tag,label,click){
  const el=document.createElement(tag);el.textContent=label;
  if(tag==='button')el.type='button';
  if(click)el.onclick=click;
  parent.append(el);return el;
 }
 function errorMessage(error,fallback){
  return denied(error)?'Owner session unavailable. Sign in again to open the private inbox.':
   error?.status===503?'Report storage is temporarily unavailable. Local reports remain on this device.':
   error?.status===409?'Someone changed this report. Refresh it before making another update.':fallback;
 }
 function setNotice(message,kind=''){
  notice.textContent=message;notice.dataset.kind=kind;
 }
 function showError(error,fallback,action=refresh){
  setNotice(errorMessage(error,fallback),'error');
  if(denied(error)){
   add(notice,'button','Sign in again',()=>window.open('/admin','_top'));
  }else add(notice,'button','Retry',action);
 }
 function clearPrivate(error){
  // A definitive authentication denial invalidates cached reports as well
  // as the current image; the site owner must reconnect before reopening.
  cancelRead();rows=[];selected=null;loaded=authorized=false;deferredRefresh=false;lastRefresh=unreadable=0;
  filter='All';query=search.value='';refreshError=error;mutationError=null;
  statusEpoch.clear();body.replaceChildren();updateFilters();
  if(dialog.open)renderList();
 }
 function showMutationError(){
  if(!mutationError)return;
  const {row,error}=mutationError;
  const message=errorMessage(error,'Try again.');
  setNotice('Status was not saved for '+(row.place||'this report')+'. '+message,'error');
  add(notice,'button','Retry',()=>{
   if(saving)return;
   const current=rows.find(r=>r.id===row.id);
   if(current)detail(current);else refresh();
  });
 }
 function stateBadge(parent,state){
  const badge=add(parent,'span',state);badge.className='owner-badge';badge.dataset.state=state;return badge;
 }
 function updateFilters(){
  const summary=q('.owner-summary'),readable=loaded&&authorized?rows:[];summary.replaceChildren();nav.replaceChildren();
  for(const state of states){
   const cell=add(summary,'div','');cell.dataset.state=state;
   add(cell,'b',readable.filter(r=>r.state===state).length);add(cell,'span',state);
  }
  for(const f of ['All',...states]){
   const b=add(nav,'button',f+' '+readable.filter(r=>f==='All'||r.state===f).length,()=>{
    filter=f;list();nav.querySelector('[aria-pressed=true]')?.focus();
   });
   b.setAttribute('aria-pressed',String(filter===f));
  }
  nav.hidden=search.parentElement.hidden=summary.hidden=!authorized||!loaded||selected!==null;
 }
 function renderList(){
  const filterFocused=nav.contains(document.activeElement);
  updateFilters();body.replaceChildren();
  const readable=authorized&&loaded,visible=readable?summaries(rows,filter,query):[];
  if(authorized&&mutationError)showMutationError();
  else if(refreshError)showError(refreshError,'Could not load reports. Try again or use local reports.');
  else if(reading?.kind==='refresh')setNotice(readable?'Refreshing reports…':'Checking owner session…');
  else if(deferredRefresh)setNotice('Waiting for status update before reconnecting…');
  else setNotice(readable?(query||filter!=='All'?visible.length+' of '+rows.length+' reports':
   rows.length+' reports · Updated '+date(lastRefresh)+' MYT')+(unreadable?' · '+unreadable+' unreadable record(s)':''):'');
  for(const row of visible){
   const btn=add(body,'button','',()=>detail(row));btn.className='owner-row';btn.dataset.report=row.id;
   const heading=add(btn,'div','');heading.className='owner-row-heading';
   add(heading,'b',row.place||'Campus');stateBadge(heading,row.state);
   add(btn,'p',row.preview||'No description');
   add(btn,'time',date(row.date)+' MYT');
  }
  if(!visible.length){
   const empty=add(body,'div','');empty.className='owner-empty';
   add(empty,'b',!readable?'Inbox not loaded':rows.length?'No matching reports':'You’re all caught up');
   add(empty,'p',!readable?'Refresh to connect to the private inbox.':rows.length?'Try another search or status filter.':'New visitor reports appear here.');
   if(readable&&(query||filter!=='All'))add(empty,'button','Clear filters',()=>{query=search.value='';filter='All';renderList();search.focus();});
  }
  if(filterFocused)nav.querySelector('[aria-pressed=true]')?.focus();
 }
 function list(focus=false){
  const previous=selected;
  // Search and filter changes are local. They must not cancel a server
  // refresh; a refreshed list is rendered with the latest query.
  if(reading?.kind!=='refresh')cancelRead();
  selected=null;renderList();
  if(focus){
   const opened=[...body.querySelectorAll('[data-report]')].find(b=>b.dataset.report===previous);
   (opened||(!search.parentElement.hidden&&search)||body.querySelector('button')||q('#refresh-inbox'))?.focus();
  }
 }
 async function refresh(){
  if(saving)return;
  refreshError=null;
  const {token,signal}=begin('refresh');
  setNotice(loaded?'Refreshing reports…':'Loading reports…');
  if(!loaded||!authorized){body.textContent='Checking the private inbox…';nav.hidden=search.parentElement.hidden=q('.owner-summary').hidden=true;}
  try{
   let cursor='',all=[],bad=0;
   const visited=new Set();
   do{
    if(visited.has(cursor))throw Error('Repeated cursor');
    visited.add(cursor);
    const page=await request('?cursor='+encodeURIComponent(cursor),{signal});
    if(!active(token))return;
    if(!Array.isArray(page.rows))throw Error('Invalid inbox');
    all.push(...page.rows);bad+=page.unreadable??0;cursor=page.cursor;
   }while(cursor);
   rows=[...new Map(all.map(row=>[row.id,row])).values()].sort((a,b)=>b.date-a.date);
   loaded=authorized=true;lastRefresh=Date.now();unreadable=bad;
   // The owner may have returned to the filtered list while refresh ran.
   const row=selected&&rows.find(r=>r.id===selected);
   finishRead(token);
   if(row)detail(row);else list();
  }catch(error){
   if(!active(token))return;
   finishRead(token);
   if(denied(error)){clearPrivate(error);return;}
   refreshError=error;
   if(!loaded||!authorized||selected===null){selected=null;renderList();}
   else showError(error,'Could not load reports. Try again or use local reports.');
  }finally{finishRead(token);}
 }
 async function detail(row){
  const {token,signal}=begin('detail');selected=row.id;updateFilters();
  if(mutationError?.row.id===row.id)mutationError=null;
  const epoch=statusEpoch.get(row.id)??0;
  const path='?id='+encodeURIComponent(row.id);
  body.replaceChildren();setNotice('Opening report…');
  const back=add(body,'button','← Back to reports',()=>list(true));back.className='owner-secondary';
  try{
   const {item,state}=await request(path,{signal});
   if(!active(token))return;
   // A read started during a status save may return the old status.
   authorized=true;
   if((statusEpoch.get(row.id)??0)===epoch)row.state=state;
   updateFilters();body.replaceChildren();setNotice('');
   const bar=add(body,'div','');bar.className='owner-bar owner-detail-bar';
   const back=add(bar,'button','← Back to reports',()=>list(true));back.className='owner-secondary';
   const status=add(bar,'label','Status');status.className='owner-state-label';
   const select=add(status,'select','');select.setAttribute('aria-label','Report status');
   for(const s of states)select.add(new Option(s,s,false,s===row.state));
   syncControls();
   select.onchange=async()=>{
    if(saving||reading?.kind==='refresh'){select.value=row.state;return;}
    const requestState=select.value;
    if(!states.includes(requestState)||requestState===row.state){select.value=row.state;return;}
    saving={id:row.id};mutationError=null;syncControls();
    setNotice('Saving status…');
    try{
     const result=await request(path,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:requestState})});
     if(!states.includes(result.state))throw Error('Invalid report status');
     const latest=rows.find(r=>r.id===row.id);
     // A concurrent owner-session denial may already have purged this row.
     if(latest){
      latest.state=row.state=result.state;
      statusEpoch.set(row.id,(statusEpoch.get(row.id)??0)+1);
      if(dialog.open&&authorized&&selected===row.id){
       const displayed=body.querySelector('select');
       if(displayed){displayed.value=row.state;updateFilters();setNotice('Status saved','success');}
      }
     }
    }catch(error){
     if(denied(error))clearPrivate(error);
     else if(rows.some(r=>r.id===row.id)){
      mutationError={row,error};
      if(dialog.open&&authorized&&selected!==null){
       if(selected===row.id){const displayed=body.querySelector('select');if(displayed)displayed.value=row.state;}
       showMutationError();
      }
     }
    }finally{
     saving=null;syncControls();
     if(dialog.open&&deferredRefresh){deferredRefresh=false;refresh();}
     else if(dialog.open&&selected===null)renderList();
    }
   };
   add(body,'h2',item.place||'Campus');
   add(body,'time',date(row.date)+' MYT · '+item.view.mode+' · X '+item.view.x.toFixed(1)+' / Z '+item.view.z.toFixed(1));
   add(body,'p',item.note);
   const locate=add(body,'button','View on campus',()=>{dialog.close();actions.locate(item.view);});locate.className='owner-primary';
   const frame=add(body,'div','');frame.className='owner-shot';
   const shot=add(frame,'img','');shot.alt='Reported location';
   shot.onerror=()=>{frame.classList.add('owner-shot-error');shot.alt='Reported screenshot could not be decoded';};
   shot.src=item.scene;
   for(const m of item.marks){
    const mark=add(frame,'i','');mark.setAttribute('aria-hidden','true');
    Object.assign(mark.style,{left:m.u*100+'%',top:m.v*100+'%',width:m.rx*200+'%',height:m.ry*200+'%'});
   }
   if(item.photo){add(body,'h3','Visitor reference photo');const img=add(body,'img','');img.alt='Reference photo';img.src=item.photo;}
   back.focus();
   if(mutationError)showMutationError();
  }catch(error){if(active(token)){if(denied(error))clearPrivate(error);else showError(error,'Could not open report. Try again.',()=>detail(row));}}
  finally{finishRead(token);}
 }
 function go(tool,keyboard=false){
  if(tool==='inbox'){if(loaded)list();else refresh();return;}
  if(tool==='logout'){
   if(!window.confirm('Sign out of Owner Studio? Saved local drafts will stay on this device.'))return;
  }
  dialog.close();actions[tool]?.(keyboard);
 }
 for(const btn of dialog.querySelectorAll('[data-tool]'))btn.onclick=e=>go(btn.dataset.tool,e?.detail===0);
 search.oninput=()=>{query=search.value;list();};
 q('#refresh-inbox').onclick=refresh;
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  // Keep only in-session filter/selection state and in-memory summaries.
  // Do not retain the private detail DOM or expose old summaries on reopen
  // before a new owner-authorized request succeeds.
  authorized=deferredRefresh=false;cancelRead();body.replaceChildren();nav.replaceChildren();q('.owner-summary').replaceChildren();setNotice('');
  actions.closed?.();
 });
 return {show(){
  if(dialog.open)return;
  // The close event can be queued. Clear here too before making the dialog
  // visible; reopening always verifies access via a fresh request.
  authorized=false;body.replaceChildren();nav.replaceChildren();q('.owner-summary').replaceChildren();setNotice('');
  dialog.showModal();
  if(loaded&&selected){const row=rows.find(r=>r.id===selected);if(row){detail(row);return;}}
  selected=null;
  if(saving){deferredRefresh=true;renderList();}else refresh();
 },get open(){return dialog.open;}};
}
