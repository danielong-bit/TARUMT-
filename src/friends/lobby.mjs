export function roomGrid(host,enter){
 const grid=host.querySelector('#fr-grid'),label=host.querySelector('#fr-total');
 let last='',busy=false;
 grid.onclick=e=>{
  const button=e.target.closest('button[data-room]');
  if(button&&!busy&&!button.disabled)enter(e,Number(button.dataset.room));
 };
 function refresh(){
  for(const b of grid.children)b.disabled=busy||b.dataset.full==='true';
 }
 function update(data){
  const key=JSON.stringify(data);
  if(last===key)return;
  last=key;
  if(!Array.isArray(data?.rooms)){
   label.textContent='Offline';
   grid.replaceChildren();
   return;
  }
  label.textContent=data.online+' online';
  const {capacity,rooms}=data;
  for(const [i,{id,count,full}] of rooms.entries()){
   let button=grid.children[i];
   if(!button){
    button=document.createElement('button');
    button.type='button';
    button.innerHTML='<span></span><b></b>';
    grid.append(button);
   }
   button.dataset.room=String(id);
   button.dataset.full=String(full);
   button.classList.toggle('occupied',count>0);
   button.firstChild.textContent='Room '+String(id).padStart(2,'0');
   button.lastChild.textContent=count+'/'+capacity;
   button.title=full?(count<capacity?'Slot reserved for reconnection':'Full'):'Join room '+id;
  }
  while(grid.children.length>rooms.length)grid.lastChild.remove();
  refresh();
 }
 return {update,busy(value){busy=value;refresh();}};
}
