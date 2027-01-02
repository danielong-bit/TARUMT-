

// Move the original controls so socket, voice permissions and draft survive navigation.
export const roomPhone={
 active:false,title:()=>'',read:()=>{},close:()=>{},launch:()=>false,
 entry(){
  return this.title()?'<button data-live-room><span class="room-symbol">●</span><strong>'+this.title()+'</strong> ›</button>':'';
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
