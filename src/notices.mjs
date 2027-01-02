import './notices.css';

const remote=()=>!!document.querySelector('meta[name="campus-board"]');
const first={id:'rooms',title:'Multiplayer · Campus rooms',date:Date.UTC(2027,0,2),
 body:'Choose a public room or use Quick join. For a private game, create a room and send your friends the invite link.'};
let board={revision:0,items:[]},pending,unavailable=false;
const views=new Set();
const stamp=()=>board.items[0]?.id??first.id;
function update(){
 const bell=document.getElementById('oa-notices');
 const read=views.size>0;
 try{
  if(read&&!unavailable)localStorage.setItem('tarumt.notice.read',stamp());
  bell?.classList.toggle('fresh',!read&&localStorage.getItem('tarumt.notice.read')!==stamp());
 }catch{}
 for(const view of views)view.draw();
}
async function refresh(){
 if(!remote()||document.hidden)return update();
 if(pending)return pending;
 pending=fetch('/api/notices',{cache:'no-store',signal:AbortSignal.timeout(8000)})
 .then(async r=>{
  if(!r.ok)throw Error();
  const data=await r.json();
  if(data.revision>=board.revision&&Array.isArray(data.items))board=data;
  unavailable=false;
 }).catch(()=>{unavailable=true;}).finally(()=>{pending=null;update();});
 return pending;
}
function node(parent,tag,value){
 const child=document.createElement(tag);
 child.textContent=value;parent.append(child);return child;
}
class Bulletin extends HTMLElement{
 connectedCallback(){views.add(this);this.draw();refresh();}
 disconnectedCallback(){views.delete(this);}
 draw(){
  const version=board.revision+'-'+unavailable;
  if(this.dataset.version===version)return;
  this.dataset.version=version;
  this.replaceChildren();
  if(unavailable)node(this,'small','Could not refresh · Retry').onclick=refresh;
  for(const item of [...board.items,...(remote()?[first]:[])]){
   const article=node(this,'article','');
   node(article,'time',new Date(item.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'}));
   node(article,'strong',item.title);
   node(article,'div',item.body);
   if(item.credit)node(article,'aside','Thanks to '+item.credit);
   if(this.hasAttribute('editor')&&item!==first){
    const remove=node(article,'button','Remove');
    remove.type='button';
    remove.onclick=()=>{if(confirm('Remove this notice?'))submit({action:'remove',id:item.id});};
   }
  }
  if(!this.children.length)node(this,'small','No announcements yet');
 }
}
if(globalThis.customElements&&!customElements.get('campus-news'))customElements.define('campus-news',Bulletin);
async function submit(fields){
 const form=document.querySelector('#news-editor'),status=form.querySelector('output');
 if(!form.keyFile.files.length){status.textContent='Select your author key first.';return;}
 if(form.hasAttribute('aria-busy'))return;
 form.setAttribute('aria-busy','true');
 try{
  const jwk=JSON.parse(await form.keyFile.files[0].text());
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const payload=JSON.stringify({...fields,host:location.hostname,revision:board.revision});
  const bytes=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(payload));
  const signature=btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const r=await fetch('/api/notices',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload,signature})});
  if(r.status===409){await refresh();status.textContent='Board changed. Review and try again.';return;}
  if(!r.ok)throw Error();
  board=await r.json();unavailable=false;update();
  status.textContent=fields.action==='post'?'Published':'Removed';
  if(fields.action==='post')form.reset();
 }catch{status.textContent='Not saved. Check your key and connection.';}
 finally{form.removeAttribute('aria-busy');}
}
export function mountNews(root){
 const bell=root.querySelector('#oa-notices');
 const edit=remote()&&new URLSearchParams(location.search).has('editNotices');
 const dialog=document.createElement('dialog');
 dialog.id='campus-board';
 dialog.setAttribute('aria-label','Campus updates');
 dialog.innerHTML='<div><b>Campus updates</b><button type="button" aria-label="Close">×</button></div>';
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onkeydown=e=>e.stopPropagation();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
 document.body.append(dialog);
 if(edit){
  const form=document.createElement('form');form.id='news-editor';
  form.innerHTML='<input required maxlength="80" name="headline" placeholder="Title"><textarea required rows="4" maxlength="800" name="body" placeholder="What changed?"></textarea><input name="credit" maxlength="200" placeholder="Contributor · What they helped with"><label>Author key<input type="file" required name="keyFile" accept=".json"></label><button>Publish</button><output></output>';
  form.onsubmit=e=>{e.preventDefault();submit({action:'post',title:form.headline.value.trim(),body:form.body.value.trim(),credit:form.credit.value.trim()});};
  dialog.append(form);
 }
 bell.onclick=()=>{
  const content=document.createElement('campus-news');
  if(edit)content.setAttribute('editor','');
  dialog.append(content);dialog.showModal();dialog.scrollTop=0;
 };
 dialog.onclose=()=>dialog.querySelector('campus-news')?.remove();
 refresh();
 if(remote())setInterval(()=>{if(!root.hidden||views.size)refresh();},90000);
}
