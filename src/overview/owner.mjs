import {pendingStatuses} from './owner-review.mjs';
import {icon} from './icons.mjs';
import './owner.css';

const states=['New','In progress','Resolved'];
const actionsList=[['models','edit','Model editor'],['align','layers','Satellite alignment'],['review','map','Campus plan'],['metrics','stats','Scene statistics'],['local','book','Local reports']];
const short={inbox:'Inbox',models:'Models',align:'Align',review:'Plan',metrics:'Stats',local:'Local',explore:'Explore',logout:'Sign out'};
const date=t=>new Date(t).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'});
const actionBtn=([k,sym,title])=>'<button type="button" data-tool="'+k+'" aria-label="'+title+'">'+icon(sym)+'<span>'+title+'</span></button>';
const summaries=(rows,filter,query)=>{
 const terms=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(filter==='All'||r.state===filter)&&terms.every(t=>[r.place,r.preview,r.state].some(s=>String(s??'').toLocaleLowerCase().includes(t))));
};

export function ownerWorkspace(root,activate){
 const box=document.createElement('div');box.id='oa-owner-dock';box.hidden=true;
 box.setAttribute('role','group');box.setAttribute('aria-label','Owner Studio shortcuts');
 box.innerHTML=[['inbox','book','Inbox'],['models','edit','Models'],['align','layers','Alignment'],['review','map','Plan'],['metrics','stats','Stats'],['local','book','Local reports'],['explore','walk','Explore']].map(actionBtn).join('');
 for(const b of box.querySelectorAll('button'))b.onclick=()=>activate(b.dataset.tool);
 root.append(box);
 return {show(on,active){box.hidden=!on;root.classList.toggle('oa-owner-workspace',on);for(const b of box.children)b.setAttribute('aria-pressed',String(b.dataset.tool===active));}};
}

export function ownerPanel(actions){
 const dialog=document.createElement('dialog');dialog.id='owner-panel';dialog.className='oa-popup';dialog.lang='en';dialog.setAttribute('aria-labelledby','owner-title');
 dialog.innerHTML=`<header><div><small class="owner-kicker">TAR UMT · KL CAMPUS</small><h1 id="owner-title">Owner Studio <span>Private</span></h1></div><button type="button" id="exit-owner" aria-label="Return to campus map">${icon('close')}</button></header><div class="owner-grid"><aside aria-label="Owner tools"><h3>Workspace</h3>${actionBtn(['inbox','book','Visitor inbox'])}<h3>Edit campus</h3>${actionsList.slice(0,2).map(actionBtn).join('')}<small>Model edits stay in this device's aerial draft until exported.</small><h3>Inspect</h3>${actionsList.slice(2).map(actionBtn).join('')}<hr>${actionBtn(['explore','walk','Explore campus'])}${actionBtn(['logout','arrow','Sign out'])}</aside><main><div class="owner-bar"><h2>Visitor reports</h2><button type="button" class="owner-secondary" id="refresh-inbox">Refresh</button></div><label class="owner-search">${icon('search')}<input type="search" placeholder="Search reports by place or note" aria-label="Search reports" autocomplete="off"></label><nav aria-label="Filter visitor reports"></nav><div class="owner-notice" role="status" aria-live="polite"></div><section aria-label="Visitor reports"></section></main></div>`;
 const q=s=>dialog.querySelector(s),body=q('section'),nav=q('nav'),notice=q('.owner-notice'),search=q('input');
 document.body.append(dialog);q('#exit-owner').onclick=()=>dialog.close();
 for(const b of dialog.querySelectorAll('aside [data-tool]'))b.dataset.short=short[b.dataset.tool];
 const api='/api/corrections',writes=pendingStatuses();
 let rows=[],filter='All',query='',generation=0,loaded=false,selected=null,unreadable=0,controller=null,lastRefresh=0,lastReport=null,listTop=0,batch=[],savingCount=0,refreshing=false;
 const syncRefresh=()=>{q('#refresh-inbox').disabled=savingCount>0||refreshing;};
 const active=t=>t===generation&&dialog.open;
 const begin=()=>{controller?.abort();refreshing=false;syncRefresh();controller=new AbortController();return {token:++generation,signal:controller.signal};};
 async function request(path='',opts={}){
  const {signal,...params}=opts,to=AbortSignal.timeout(16000);
  const res=await fetch(api+path,{cache:'no-store',...params,signal:signal&&AbortSignal.any?AbortSignal.any([signal,to]):signal??to});
  if(!res.ok)throw Object.assign(new Error('Inbox request failed'),{status:res.status});
  if(!res.headers.get('content-type')?.includes('application/json'))throw Object.assign(Error('Inbox unavailable'),{status:res.redirected?401:undefined});
  return res.json();
 }
 function add(parent,tag,label,click,cls){
  const el=document.createElement(tag);el.textContent=label;if(tag==='button')el.type='button';if(cls)el.className=cls;if(click)el.onclick=click;parent.append(el);return el;
 }
 const setNotice=(m,kind='')=>{notice.textContent=m;notice.dataset.kind=kind;};
 function showError(err,fallback,act=refresh){
  const st=err?.status;
  setNotice(st===401||st===403?'Owner session unavailable. Sign in again to open the private inbox.':st===503?'Report storage is temporarily unavailable. Local reports remain on this device.':st===409?'Someone changed this report. Refresh it before making another update.':fallback,'error');
  add(notice,'button',st===401||st===403?'Sign in again':'Retry',st===401||st===403?()=>window.open('/admin','_top'):act);
 }
 function updateFilters(){
  nav.hidden=search.parentElement.hidden=!loaded||selected!==null;if(nav.hidden)return;
  nav.replaceChildren();
  for(const f of ['All',...states]){
   const cnt=rows.filter(r=>f==='All'||r.state===f).length;
   const b=add(nav,'button','',()=>{filter=f;list();nav.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});});
   b.dataset.state=f;b.setAttribute('aria-pressed',String(filter===f));b.setAttribute('aria-label',f+' '+cnt);
   add(b,'b',cnt);add(b,'span',f);
  }
 }
 function list(focus=false){
  begin();selected=null;updateFilters();body.replaceChildren();
  const visible=summaries(rows,filter,query);batch=visible;let returning=null;
  setNotice(loaded?(query||filter!=='All'?visible.length+' of '+rows.length+' reports':rows.length+' reports · Updated '+date(lastRefresh)+' MYT')+(unreadable?' · '+unreadable+' unreadable record(s)':''):'');
  for(const row of visible){
   const btn=add(body,'button','',()=>{listTop=dialog.scrollTop;detail(row);},'owner-row');btn.dataset.report=row.id;
   if(row.id===lastReport)returning=btn;
   const h=add(btn,'div','',null,'owner-row-heading');add(h,'b',row.place||'Campus');
   add(h,'span',row.state,null,'owner-badge').dataset.state=row.state;
   add(btn,'p',row.preview||'No description');add(btn,'time',date(row.date)+' MYT');
  }
  if(!visible.length){
   const em=add(body,'div','',null,'owner-empty');
   add(em,'b',!loaded?'Inbox not loaded':rows.length?'No matching reports':'You’re all caught up');
   add(em,'p',!loaded?'Refresh to connect to the private inbox.':rows.length?'Try another search or status filter.':'New visitor reports appear here.');
   if(query||filter!=='All')add(em,'button','Clear filters',()=>{query=search.value='';filter='All';list();search.focus();});
  }
  if(focus){dialog.scrollTop=listTop;const t=returning??body.querySelector('button');t?.focus({preventScroll:true});t?.scrollIntoView({block:'nearest'});}
 }
 async function refresh(){
  const prev=selected,{token,signal}=begin();refreshing=true;syncRefresh();setNotice('Loading reports…');
  if(!loaded){body.textContent='Loading the private inbox…';nav.hidden=search.parentElement.hidden=true;}
  try{
   await writes.wait();if(!active(token))return;
   let cursor='',all=[],bad=0,visited=new Set();
   do{
    if(visited.has(cursor))throw Error('Repeated cursor');visited.add(cursor);
    const page=await request('?cursor='+encodeURIComponent(cursor),{signal});if(!active(token))return;
    if(!Array.isArray(page.rows))throw Error('Invalid inbox');
    all.push(...page.rows);bad+=page.unreadable??0;cursor=page.cursor;
   }while(cursor);
   rows=[...new Map(all.map(r=>[r.id,r])).values()].sort((a,b)=>b.date-a.date);loaded=true;lastRefresh=Date.now();unreadable=bad;
   const row=prev&&rows.find(r=>r.id===prev);if(row){batch=summaries(rows,filter,query);detail(row);}else list();
  }catch(e){if(!active(token))return;if(!loaded)list();showError(e,'Could not load reports. Try again or use local reports.');}
  finally{if(active(token)){refreshing=false;syncRefresh();}}
 }
 async function detail(row){
  const {token,signal}=begin(),path='?id='+encodeURIComponent(row.id);lastReport=selected=row.id;updateFilters();
  body.replaceChildren();setNotice('Opening report…');add(body,'button','← Back to reports',()=>list(true),'owner-secondary');
  try{
   await writes.wait(row.id);if(!active(token))return;
   const {item,state}=await request(path,{signal});if(!active(token))return;
   row.state=state;updateFilters();body.replaceChildren();setNotice('');
   const bar=add(body,'div','',null,'owner-bar owner-detail-bar'),back=add(bar,'button','← Back to reports',()=>list(true),'owner-secondary');
   const idx=batch.findIndex(r=>r.id===row.id);
   if(idx>=0&&batch.length>1){
    const pager=add(bar,'div','',null,'owner-pager');
    const pb=(dir,lbl,d)=>{const t=batch[idx+d],b=add(pager,'button',dir,()=>{if(t)detail(t);});b.setAttribute('aria-label',lbl);b.title=lbl;b.disabled=!t;};
    pb('‹','Previous report',-1);add(pager,'span',(idx+1)+' / '+batch.length);pb('›','Next report',1);
   }
   const select=add(add(bar,'label','Status',null,'owner-state-label'),'select','');select.setAttribute('aria-label','Report status');
   for(const s of states)select.add(new Option(s,s,false,s===state));
   select.onchange=async()=>{
    if(select.disabled)return;const st=select.value;savingCount++;select.disabled=true;syncRefresh();setNotice('Saving status…');
    try{
     const r=await writes.save(row.id,()=>request(path,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:st})}));
     row.state=r.state;if(active(token)){select.value=row.state;updateFilters();setNotice('Status saved','success');}
    }catch(e){if(active(token)){select.value=row.state;showError(e,'Status was not saved. Try again.',()=>detail(row));}}
    finally{savingCount--;select.disabled=false;syncRefresh();if(dialog.open&&token!==generation&&selected===null)list();}
   };
   add(body,'h2',item.place||'Campus');
   add(body,'time',date(row.date)+' MYT · '+item.view.mode+' · X '+item.view.x.toFixed(1)+' / Z '+item.view.z.toFixed(1));
   add(body,'p',item.note);
   const tools=add(body,'div','',null,'owner-location-tools');
   add(tools,'button','View on campus',()=>{dialog.close();actions.locate(item.view);},'owner-primary');
   add(tools,'button','Edit nearby model',()=>{dialog.close();actions.edit(item.view);},'owner-secondary');
   const frame=add(body,'div','',null,'owner-shot'),shot=add(frame,'img','');shot.alt='Reported location';
   shot.onerror=()=>{frame.classList.add('owner-shot-error');shot.alt='Reported screenshot could not be decoded';};shot.src=item.scene;
   for(const m of item.marks){const mk=add(frame,'i','');mk.setAttribute('aria-hidden','true');Object.assign(mk.style,{left:m.u*100+'%',top:m.v*100+'%',width:m.rx*200+'%',height:m.ry*200+'%'});}
   if(item.photo){add(body,'h3','Visitor reference photo');const img=add(body,'img','');img.alt='Reference photo';img.src=item.photo;}
   dialog.scrollTop=0;back.focus({preventScroll:true});
  }catch(e){if(active(token))showError(e,'Could not open report. Try again.',()=>detail(row));}
 }
 for(const btn of dialog.querySelectorAll('[data-tool]'))btn.onclick=()=>{
  const t=btn.dataset.tool;if(t==='inbox')return loaded?list():refresh();
  if(t==='logout'&&!window.confirm('Sign out of Owner Studio? Saved local drafts will stay on this device.'))return;
  dialog.close();actions[t]?.();
 };
 search.oninput=()=>{query=search.value;list();};q('#refresh-inbox').onclick=refresh;
 dialog.addEventListener('close',()=>{if(dialog.open)return;controller?.abort();generation++;refreshing=false;syncRefresh();actions.closed?.();});
 return {show(){if(dialog.open)return;dialog.showModal();if(!loaded||Date.now()-lastRefresh>60000)refresh();else{const r=selected&&rows.find(x=>x.id===selected);r?detail(r):list();}},get open(){return dialog.open;}};
}
