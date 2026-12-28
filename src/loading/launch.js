// This tiny entry point runs while a packed file is still streaming.
// The hosted version can wait for a choice before fetching the game.
window.campusLaunch=new Promise(resolve=>{
 const el=id=>document.getElementById(id),view=el('loading-view'),home=el('campus-start');
 const query=new URLSearchParams(location.search);
 const direct=location.hash==='#public'||new URLSearchParams(location.hash.slice(1)).has('room')||
  query.get('autostart')==='1'||query.has('classic')||query.has('overview');
 // Explicit rendering flags and capture routes keep their own defaults.
 // A direct link must not select a route or overwrite the saved preference.
 if(location.pathname==='/admin'||['qa','trailer','native','lite','look','film'].some(key=>query.has(key))){
  resolve(null);return;
 }
 let saved=null;
 try{saved=localStorage.getItem('tarumt.graphics');}catch{}
 if(direct){resolve(saved==='smooth'||saved==='quality'?{profile:saved}:null);return;}
 const smooth=el('kl-smooth'),quality=el('kl-quality');
 let profile='smooth';
 function graphics(value){
  profile=value==='quality'?'quality':'smooth';
  smooth.setAttribute('aria-pressed',String(profile==='smooth'));
  quality.setAttribute('aria-pressed',String(profile==='quality'));
 }
 graphics(saved);
 smooth.onclick=()=>graphics('smooth');
 quality.onclick=()=>graphics('quality');
 function choose(action){
  if(home.hidden)return;
  home.hidden=true;
  try{localStorage.setItem('tarumt.graphics',profile);}catch{}
  delete view.dataset.home;
  el('loading-status').textContent=action==='walk'?'Opening Gate 1…':'Opening campus map…';
  view.querySelector('.kl-lockup').focus({preventScroll:true});
  resolve({action,profile});
 }
 el('kl-walk').onclick=()=>choose('walk');
 el('kl-map').onclick=()=>choose('map');
 home.hidden=false;view.dataset.home='';
 el('kl-walk').focus({preventScroll:true});
});
