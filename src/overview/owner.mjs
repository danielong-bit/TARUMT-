import {icon} from './icons.mjs';
import './owner.css';

export function ownerPanel(actions){
 const dialog=document.createElement('dialog');
 dialog.id='owner-panel';dialog.setAttribute('aria-label','Campus administration');
 const states=['New','In progress','Resolved'];
 const tools=(ids)=>ids.map(([key,symbol,title])=>'<button data-tool="'+key+'">'+icon(symbol)+title+'</button>').join('');
 dialog.innerHTML=`
 <header><strong>TAR UMT <small>Owner</small></strong><button id="exit-owner" aria-label="Close">${icon('close')}</button></header>
 <div class="owner-grid">
 <aside><h3>Edit campus</h3>${tools([['models','edit','Model editor'],['align','layers','Satellite alignment']])}
 <small>Drafts stay on this device until exported.</small>
 <h3>Inspect</h3>${tools([['review','map','Campus plan'],['metrics','stats','Scene statistics'],['local','edit','Local reports']])}
 <hr>${tools([['logout','arrow','Sign out']])}</aside>
 <main><div class="owner-bar"><h2>Visitor reports</h2><button id="refresh-inbox">Refresh</button></div>
 <nav></nav><section aria-live="polite"></section></main></div>`;
 const q=s=>dialog.querySelector(s),body=q('section');
 document.body.append(dialog);dialog.showModal();
 dialog.onclose=()=>dialog.remove();
 q('#exit-owner').onclick=()=>dialog.close();
 for(const btn of dialog.querySelectorAll('[data-tool]'))btn.onclick=()=>{dialog.close();actions[btn.dataset.tool]();};
 const api='/api/corrections';
 async function request(path='',options){
  const res=await fetch(api+path,options);
  if(!res.ok)throw Error();
  return res.json();
 }
 let rows=[],filter='All',generation=0;
 function add(parent,tag,label,click){
  const el=document.createElement(tag);el.textContent=label;
  if(click)el.onclick=click;
  parent.append(el);return el;
 }
 const date=t=>new Date(t).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'});
 function list(){
  generation++;
  const nav=q('nav');nav.replaceChildren();body.replaceChildren();
  const subset=f=>rows.filter(r=>f==='All'||r.state===f);
  for(const f of ['All',...states]){
   add(nav,'button',f+'  '+subset(f).length,()=>{filter=f;list();}).setAttribute('aria-pressed',String(filter===f));
  }
  for(const row of subset(filter)){
   const btn=add(body,'button','',()=>detail(row));btn.className='owner-row';
   add(btn,'small',row.state);add(btn,'b',row.place||'Campus');
   add(btn,'p',row.preview);add(btn,'time',date(row.date));
  }
  if(!body.childElementCount)add(body,'p',rows.length?'No reports in this view.':'No visitor reports yet.');
 }
 async function refresh(){
  const token=++generation;
  q('nav').replaceChildren();body.textContent='Loading reports…';
  try{
   let cursor='',all=[];
   do{
    const page=await request('?cursor='+encodeURIComponent(cursor));
    if(token!==generation||!dialog.open)return;
    all.push(...page.rows);cursor=page.cursor;
   }while(cursor);
   rows=all.sort((a,b)=>b.date-a.date);list();
  }catch{if(token===generation)body.textContent='Cannot load reports. Refresh to retry.';}
 }
 async function detail(row){
  const token=++generation,path='?id='+row.id;
  body.textContent='Opening report…';
  try{
   const {item,state}=await request(path);
   if(token!==generation)return;
   row.state=state;body.replaceChildren();
   const bar=add(body,'div','');bar.className='owner-bar';
   add(bar,'button','← Back',list);
   const select=add(bar,'select','');select.setAttribute('aria-label','Report status');
   for(const s of states)select.add(new Option(s,s,false,s===state));
   const notice=add(body,'small','');
   select.onchange=async()=>{
    select.disabled=true;notice.textContent='Saving…';
    try{
     const result=await request(path,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:select.value})});
     row.state=result.state;notice.textContent='Status saved';
     if(token===generation){
      if(filter!=='All')filter=row.state;
      list();
     }
    }catch{select.value=row.state;notice.textContent='Update failed. Refresh and retry.';}
    finally{select.disabled=false;}
   };
   add(body,'h2',item.place);
   add(body,'time',date(row.date)+' MYT · '+item.view.mode+' · X '+item.view.x.toFixed(1)+' / Z '+item.view.z.toFixed(1));
   add(body,'p',item.note);
   const frame=add(body,'div','');frame.className='owner-shot';
   const shot=add(frame,'img','');shot.alt='Reported location';shot.src=item.scene;
   for(const m of item.marks){
    Object.assign(add(frame,'i','').style,{left:m.u*100+'%',top:m.v*100+'%',width:m.rx*200+'%',height:m.ry*200+'%'});
   }
   add(body,'button','View on campus',()=>{dialog.close();actions.locate(item.view);});
   if(item.photo){add(body,'h3','Visitor photo');const img=add(body,'img','');img.alt='Reference photo';img.src=item.photo;}
  }catch{if(token===generation)body.textContent='Could not open report. Refresh to retry.';}
 }
 q('#refresh-inbox').onclick=refresh;refresh();
}
