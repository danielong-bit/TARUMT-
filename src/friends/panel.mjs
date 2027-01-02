import {icon} from '../overview/icons.mjs';

const button=(id,label,symbol='',cls='')=>'<button type="button" id="fr-'+id+'" class="'+cls+'">'+(symbol?icon(symbol):'')+'<span>'+label+'</span></button>';
const action=(id,label,symbol)=>'<button type="button" id="fr-'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(symbol)+'</button>';

export function mountPanel(image){
 const dialog=document.createElement('dialog');
 dialog.id='friend-room';dialog.setAttribute('aria-labelledby','fr-title');dialog.lang='en';
 dialog.innerHTML=`
  <header>
   <img alt=""><div class="fr-scrim"></div>
   <div class="fr-title"><h2 id="fr-title">Multiplayer</h2></div>
   ${action('close','Close friends','close')}
  </header>
  <div class="fr-body">
   <section id="fr-offline" hidden>
    <p>Multiplayer requires a campus server link.</p>
    ${button('solo','Continue solo','walk','fr-main')}
   </section>
   <form id="fr-entry" hidden>
    <div class="fr-tabs" id="fr-modes">
     ${button('single','Single player','walk')}${button('multi','Multiplayer','friends')}
    </div>
    <label>Nickname<input id="fr-name" placeholder="Optional for public campus" autocapitalize="words" autocomplete="off" maxlength="32" required></label>
    <div id="fr-profile"><label>Avatar<select id="fr-avatar"><option value="auto">Auto</option><option value="female">Female student</option><option value="male">Male student</option><option value="yuri">Yuri</option></select></label></div>
    <section id="fr-lobby">
     <div><strong>Public rooms</strong><span id="fr-total" aria-live="polite">Connecting…</span></div>
     <div id="fr-grid"></div>
    </section>
    ${button('public','Quick join','friends','fr-main')}
    <div id="fr-invite-field" hidden>
     <label>Room code<input id="fr-code" placeholder="8-character code or link" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="12"></label>
    </div>
    <button type="submit" id="fr-connect">${icon('friends')}<span>Create private room</span></button>
    ${button('switch','Join with a code')}
   </form>
   <section id="fr-room" hidden>
    <div class="fr-tabs">
     ${button('party','Room','friends')}${button('chat','Chat','chat')}
    </div>
    <div id="fr-roster">
     <div class="fr-code-line" id="fr-code-line">
      <div><div class="fr-kicker">ROOM CODE</div><output id="fr-number"></output></div>
      ${button('copy','Copy invite','copy')}
     </div>
     <div id="fr-share-tip" hidden></div>
     <div id="fr-progress" aria-label="Shared campus walk">
      <div><b>1</b>Gate 1</div><i></i><div><b>2</b>Library</div><i></i><div><b>3</b>Yum Yum</div>
     </div>
     <h3 id="fr-goal"></h3>
     <p id="fr-next"></p>
     <div class="fr-start">
      ${button('walk','Meet at Gate 1','walk','fr-main')}
      ${button('follow','Auto walk','path')}
     </div>
     <div class="fr-kicker" id="fr-count"></div>
     <ul id="fr-people"></ul>
    </div>
    <div id="fr-chat-view" hidden>
     <div role="log" aria-live="polite" aria-label="Room messages" id="fr-log"></div>
     <form id="fr-compose">
      <input placeholder="Message your room" id="fr-text" aria-label="Message your room" maxlength="280" enterkeyhint="send" autocomplete="off" required>
      <button aria-label="Send message" type="submit" class="fr-main" id="fr-send">${icon('send')}</button>
     </form>
    </div>
    <div class="fr-voice">
     <div class="fr-voice-row" id="fr-voice-row">
      ${button('mic','Turn mic on','muted')}
      ${button('listen','Listen')}
      ${button('play-audio','Play audio')}
     </div>
     <p class="fr-muted" id="fr-voice-info"></p>
     <details id="fr-backup" hidden>
      <summary>Voice chat</summary>
      ${button('relay','Join voice · Mic off','muted')}
     </details>
    </div>
    <div class="fr-foot">${button('greet','Wave','wave')}${button('leave','Leave room')}</div>
   </section>
   <div id="fr-alert" hidden role="status"></div>
  </div>`;
 dialog.querySelector('img').src=image;
 const hud=document.createElement('aside');
 hud.id='friends-hud';hud.hidden=true;hud.setAttribute('aria-label','Friend room');
 hud.innerHTML=`
  <button type="button" id="fr-open" title="Room and directions">${icon('friends')}<span></span>${icon('arrow')}</button>
  <div class="fr-controls">${action('say-hi','Wave to friends','wave')}${action('messages','Room chat · K','chat')}${action('talk','Turn microphone on','muted')}</div>
  <div id="fr-near" hidden></div>
  <div id="fr-toast" hidden role="status"></div>`;
 const mute=document.createElement('button');
 mute.id='fr-mute';mute.hidden=true;mute.type='button';
 mute.innerHTML=icon('mic')+'<span>Mic on · Mute</span>';
 document.body.append(dialog,hud,mute);
 return {dialog,hud,mute};
}
