

// Move the original controls so socket, voice permissions and draft survive navigation.
export const roomPhone={
 active:false,title:()=>'',read:()=>{},close:()=>{},launch:()=>false,
 entry(){
  return this.title()?'<button data-live-room><svg class="im-avatar" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#098575"/><g fill="white"><circle cx="16" cy="16" r="5"/><circle cx="26" cy="17" r="3.6"/><path d="M7 29a9 7 0 0 1 18 0ZM23 22q9-2 10 6h-6q0-3-4-6"/></g></svg><strong>'+this.title()+'</strong> ›</button>':'';
 },
 refresh(){
  const title=document.querySelector('.im-room strong,[data-live-room] strong');
  if(title)title.textContent=this.title();
 },
 restore(){},
 mount(screen){
  if(this.active)return;
  const panel=document.getElementById('fr-chat-view'),voice=document.querySelector('#fr-room .fr-voice');
  if(!panel||!voice)return;
  const parent=panel.parentNode,after=voice.nextSibling;
  screen.innerHTML='<section class="im-room"><header><button data-inbox>‹ Messages</button><strong></strong></header></section>';
  const view=screen.firstChild;
  view.append(voice,panel);panel.hidden=false;
  this.active=true;
  this.refresh();this.read();
  const backup=document.getElementById('fr-backup');
  if(backup&&!backup.hidden&&this.title().startsWith('Room '))backup.setAttribute('open','');
  this.restore=()=>{
   this.active=false;panel.hidden=true;
   parent.insertBefore(panel,after);parent.insertBefore(voice,after);
   this.restore=()=>{};
  };
 }
};
