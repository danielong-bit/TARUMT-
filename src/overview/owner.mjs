import {icon} from './icons.mjs';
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
 for(const btn of box.querySelectorAll('button'))btn.onclick=()=>activate(btn.dataset.tool);
 root.append(box);
 return {show(on,active){
  box.hidden=!on;
  root.classList.toggle('oa-owner-workspace',on);
  for(const b of box.children)b.setAttribute('aria-pressed',String(b.dataset.tool===active));
 }};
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
 let rows=[],filter='All',query='',generation=0,loaded=false,selected=null,saving=false,unreadable=0;
 let controller=null,lastRefresh=0;
 function begin(){
  controller?.abort();
  controller=new AbortController();
  return {token:++generation,signal:controller.signal};
 }
 const active=token=>token===generation&&dialog.open;
 async function request(path='',options={}){
  const {signal,...params}=options;
  const timeout=AbortSignal.timeout(16000);
  const combined=signal&&AbortSignal.any?AbortSignal.any([signal,timeout]):signal??timeout;
  const res=await fetch(api+path,{cache:'no-store',...params,signal:combined});
  if(!res.ok)throw Object.assign(new Error('Inbox request failed'),{status:res.status});
  if(!res.headers.get('content-type')?.includes('application/json'))throw Object.assign(Error('Inbox unavailable'),{status:res.redirected?401:undefined});
  return res.json();
 }
 function add(parent,tag,label,click){
  const el=document.createElement(tag);el.textContent=label;
  if(tag==='button')el.type='button';
  if(click)el.onclick=click;
  parent.append(el);return el;
 }
 function errorMessage(error,fallback){
  return error?.status===401||error?.status===403?'Owner session unavailable. Sign in again to open the private inbox.':
   error?.status===503?'Report storage is temporarily unavailable. Local reports remain on this device.':
   error?.status===409?'Someone changed this report. Refresh it before making another update.':fallback;
 }
 function setNotice(message,kind=''){
  notice.textContent=message;notice.dataset.kind=kind;
 }
 function showError(error,fallback,action=refresh){
  setNotice(errorMessage(error,fallback),'error');
  if(error?.status===401||error?.status===403){
   add(notice,'button','Sign in again',()=>window.open('/admin','_top'));
  }else add(notice,'button','Retry',action);
 }
 function stateBadge(parent,state){
  const badge=add(parent,'span',state);badge.className='owner-badge';badge.dataset.state=state;return badge;
 }
 function updateFilters(){
  const summary=q('.owner-summary');summary.replaceChildren();nav.replaceChildren();
  for(const state of states){
   const cell=add(summary,'div','');cell.dataset.state=state;
   add(cell,'b',rows.filter(r=>r.state===state).length);add(cell,'span',state);
  }
  for(const f of ['All',...states]){
   const b=add(nav,'button',f+' '+rows.filter(r=>f==='All'||r.state===f).length,()=>{
    filter=f;list();nav.querySelector('[aria-pressed=true]')?.focus();
   });
   b.setAttribute('aria-pressed',String(filter===f));
  }
  nav.hidden=search.parentElement.hidden=summary.hidden=!loaded||selected!==null;
 }
 function list(focus=false){
  begin();selected=null;updateFilters();body.replaceChildren();
  const visible=summaries(rows,filter,query);
  setNotice(loaded?(query||filter!=='All'?visible.length+' of '+rows.length+' reports':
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
   add(empty,'b',!loaded?'Inbox not loaded':rows.length?'No matching reports':'You’re all caught up');
   add(empty,'p',!loaded?'Refresh to connect to the private inbox.':rows.length?'Try another search or status filter.':'New visitor reports appear here.');
   if(query||filter!=='All')add(empty,'button','Clear filters',()=>{query=search.value='';filter='All';list();search.focus();});
  }
  if(focus)body.querySelector('button')?.focus();
 }
 async function refresh(){
  const previous=selected;
  const {token,signal}=begin();
  q('#refresh-inbox').disabled=true;
  setNotice('Loading reports…');
  if(!loaded){body.textContent='Loading the private inbox…';nav.hidden=search.parentElement.hidden=q('.owner-summary').hidden=true;}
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
   loaded=true;lastRefresh=Date.now();unreadable=bad;
   const row=previous&&rows.find(r=>r.id===previous);
   if(row)detail(row);else list();
  }catch(error){
   if(!active(token))return;
   if(!loaded)list();
   showError(error,'Could not load reports. Try again or use local reports.');
  }finally{q('#refresh-inbox').disabled=false;}
 }
 async function detail(row){
  const {token,signal}=begin();selected=row.id;updateFilters();
  const path='?id='+encodeURIComponent(row.id);
  body.replaceChildren();setNotice('Opening report…');
  const back=add(body,'button','← Back to reports',()=>list(true));back.className='owner-secondary';
  try{
   const {item,state}=await request(path,{signal});
   if(!active(token))return;
   row.state=state;updateFilters();body.replaceChildren();setNotice('');
   const bar=add(body,'div','');bar.className='owner-bar owner-detail-bar';
   const back=add(bar,'button','← Back to reports',()=>list(true));back.className='owner-secondary';
   const status=add(bar,'label','Status');status.className='owner-state-label';
   const select=add(status,'select','');select.setAttribute('aria-label','Report status');
   for(const s of states)select.add(new Option(s,s,false,s===state));
   select.onchange=async()=>{
    if(saving)return;
    saving=true;select.disabled=true;q('#refresh-inbox').disabled=true;
    setNotice('Saving status…');
    try{
     const result=await request(path,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:select.value})});
     row.state=result.state;
     if(active(token)){select.value=row.state;updateFilters();setNotice('Status saved','success');}
    }catch(error){
     if(active(token)){select.value=row.state;showError(error,'Status was not saved. Try again.',()=>detail(row));}
    }finally{
     saving=false;select.disabled=false;q('#refresh-inbox').disabled=false;
     if(dialog.open&&token!==generation&&selected===null)list();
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
  }catch(error){if(active(token))showError(error,'Could not open report. Try again.',()=>detail(row));}
 }
 function go(tool){
  if(tool==='inbox'){if(loaded)list();else refresh();return;}
  if(tool==='logout'){
   if(!window.confirm('Sign out of Owner Studio? Saved local drafts will stay on this device.'))return;
  }
  dialog.close();actions[tool]?.();
 }
 for(const btn of dialog.querySelectorAll('[data-tool]'))btn.onclick=()=>go(btn.dataset.tool);
 search.oninput=()=>{query=search.value;list();};
 q('#refresh-inbox').onclick=refresh;
 dialog.addEventListener('close',()=>{controller?.abort();generation++;q('#refresh-inbox').disabled=false;actions.closed?.();});
 return {show(){
  if(dialog.open)return;
  dialog.showModal();
  if(!loaded)refresh();else if(selected){const row=rows.find(r=>r.id===selected);if(row)detail(row);else list();}
  else list();
 },get open(){return dialog.open;}};
}
