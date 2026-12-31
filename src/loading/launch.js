// This tiny entry point runs while a packed file is still streaming.
// The hosted version can wait for a choice before fetching the game.
window.campusLaunch=new Promise(resolve=>{
 const el=id=>document.getElementById(id),view=el('loading-view'),home=el('campus-start');
 const query=new URLSearchParams(location.search);
 const direct=location.pathname==='/admin'||location.hash==='#public'||new URLSearchParams(location.hash.slice(1)).has('room')||
  query.get('autostart')==='1'||['classic','overview','qa','trailer','native','lite','look','film'].some(key=>query.has(key));
 if(direct){resolve(null);return;}
 function choose(action){
  if(home.hidden)return;
  home.hidden=true;
  delete view.dataset.home;
  el('loading-status').textContent=action==='walk'?'Opening Gate 1…':'Opening campus map…';
  view.querySelector('.kl-lockup').focus({preventScroll:true});
  resolve({action});
 }
 el('kl-walk').onclick=()=>choose('walk');
 el('kl-map').onclick=()=>choose('map');
 home.hidden=false;view.dataset.home='';
 el('kl-walk').focus({preventScroll:true});
});
