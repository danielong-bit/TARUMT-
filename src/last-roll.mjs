import {frames, destination, endings, goal, year, saveKey, newRoll, restoreRoll, inOrder,frameAligned} from './story.mjs';

// Both modes use the same plates, shot with the game's own camera at the
// same coordinates in each era. The negatives are part of the offline file.
const plates = import.meta.glob('./assets/roll/*.webp',{eager:true,query:'?inline',import:'default'});
const image = (name,era) => plates['./assets/roll/'+name+era+'.webp'];
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const bird = `<svg viewBox="0 0 64 52" class="crane" aria-hidden="true">
  <path fill="#ffe382" d="M2 9l26 15L54 2 40 28l9 7 13-7-15 14-22 7z"/>
  <path fill="#c17631" d="M2 9l26 15-3 25zM25 49l15-21 9 7z"/>
  <path fill="#fff5c2" d="M2 9l30 24-7 16zM54 2 32 33l-4-9z"/>
  <path fill="#ecac47" d="M32 33 54 2 40 28zM49 35l13-7-15 14z"/>
</svg>`;

function button(action,label,primary=false){
  return `<button type="button" data-do="${action}" class="${primary?'amber':'outline'}">${label}</button>`;
}
function print(frame,i) {
  return `<figure class="print"><img src="${image(frame.shot,frame.era)}" alt="${frame.place} in ${year(frame.era)}">
    <figcaption><span>${pad(i+1)} &nbsp; ${frame.place}</span><time>${frame.time}</time></figcaption></figure>`;
}

export function createStory(sound) {
  const panel=$('roll'), start=$('story-start'), mode=$('photo-mode');
  let roll=newRoll(), saveOK=true, walk=null, active=false, screen='', era=0;
  let order=[], hinted=false, previous, allow3D=true;
  const stage=()=>roll.count+Number(!!roll.developed);
  try {roll=restoreRoll(localStorage.getItem(saveKey));} catch {saveOK=false;}
  function sync() {
    start.querySelector('span').textContent=active?'Resume story':roll.ending?'View ending':roll.started?'Continue story':'Start story';
    $('story-tagline').textContent=roll.ending ? 'Roll developed  ·  '+roll.unlocked.length+' of 2 endings found'
      :roll.started ? roll.count+' / 5 photos  ·  Next stop: '+goal(stage()).place
      :'Find five lost photographs across a century.';
  }
  function save() {
    try {localStorage.setItem(saveKey,JSON.stringify(roll));} catch {saveOK=false;}
    sync();
  }
  function show(name,html) {
    screen=name;
    panel.dataset.page=name;
    panel.innerHTML=html;
    if(!panel.open) panel.showModal();
    panel.scrollTop=0;
    panel.querySelector('h2')?.focus({preventScroll:true});
  }
  function heading(kicker,title) {
    return `<div class="frame-label">${kicker}</div><h2 tabindex="-1" id="roll-heading">${title}</h2>`;
  }
  function home() {
    panel.close();
    if(active) {
      walk.pause();
      $('entry').hidden=false;
    }
    else sound.mute(true);
    sync();
    start.focus({preventScroll:true});
  }
  function resume() {
    panel.close();
    walk.resume(era);
  }
  function intro() {
    show('intro',`<div class="intro-plate"><img src="${image('pintu',0)}" alt="Pintu 2 at sundown">${bird}</div>
      <div class="paper-body">${heading('Story  /  Gate 2 → Yum Yum','The last roll')}
      <p>A camera lies on the pavement at Gate 2. Through its lens, the campus jumps a hundred years. Inside the case, a note:</p>
      <blockquote>“Find the five gold paper cranes. I’ll meet you at our table.”</blockquote>
      <p class="quiet">${mode.checked?'Photo mode · Search the pictures and switch years to reveal the cranes.':'3D walk · Follow the arrow to each photo spot. Open the camera and look in both years.'}</p>
      <div class="roll-actions">${button('begin',mode.checked?'Open camera':'Begin walk',true)}${allow3D?button('mode',mode.checked?'Walk in 3D':'Photo mode'):''}${button('home','Back')}</div></div>`);
  }
  function begin() {
    if(!mode.checked && !walk) {panel.close(); start.dispatchEvent(new Event('need-world'));return;}
    roll.started=true;order=[];hinted=false;
    save();
    if(mode.checked) {
      active=false;
      sound.start();sound.mute(false);
      camera();
    } else {
      panel.close();active=true;sync();
      walk.spawn(stage(),era);
    }
  }
  function camera() {
    if(roll.developed)return align();
    const f=goal(roll.count), final=f===destination, visible=era===f.era;
    const clue=final ? 'The camera opens at the table in 2126.' : f.clue;
    sound.mix(era);
    show('camera',`<div class="finder-head">
      <div>${heading(final?'Last stop':'Frame '+pad(roll.count+1)+' / 05',f.place)}</div>
      <div class="roll-actions">${button('journal','Roll · '+roll.count+'/5')}${button(active?'back':'home',active?'Walk':'Menu')}</div>
      </div>
      <div class="finder" id="finder">
        <img draggable="false" src="${image(f.shot,era)}" alt="${f.place} in ${year(era)}">
        <span class="finder-corners"></span>
        ${visible&&!final?`<button class="find-bird ${hinted?'marked':''}" aria-label="Photograph the gold paper crane" data-do="expose" style="left:${f.bird[0]}%;top:${f.bird[1]}%">${bird}</button>`:''}
        <span id="era-stamp">${year(era)}</span>
      </div>
      <div class="finder-foot">
        <div><p id="clue" role="status">${hinted&&!visible?'Try '+year(f.era)+'. ':''}${clue}</p>
        <span class="quiet">${final?'Switch years to open the roll.':'Select the gold crane in the picture. It only appears in one year.'}</span></div>
        <div class="roll-actions">${!final?button('hint','Hint'):''}
        ${final&&visible?button('develop','Develop roll',true):button('time','Switch to '+year(1-era),true)}</div>
      </div>`);
    $('finder').onclick=e=>{
      if(e.target.closest('button') || final) return;
      $('clue').textContent=visible?'Look closer. '+clue:'No crane in this year. Try '+year(1-era)+'.';
    };
  }
  function expose() {
    const f=frames[roll.count];
    if(screen!=='camera'||!f||era!==f.era)return;
    sound.shutter();
    const i=roll.count++;
    save();
    hinted=false;
    show('print',`<div class="paper-body">${heading('Frame '+pad(roll.count)+' / 05  ·  '+year(era),f.place)}
      ${print(f,i)}
      <blockquote>“${f.note}”</blockquote>
      <div class="roll-actions">${button('next',goal(roll.count).place+' '+arrow,true)}${button('journal','View roll')}${button('home','Menu')}</div>
      <p class="quiet">${saveOK?'Checkpoint saved on this device.':'Storage unavailable. Keep this game open to keep your progress.'}</p></div>`);
  }
  function journal() {
    if(screen!=='journal')previous=screen;
    const content=frames.slice(0,roll.count).map((f,i)=>`<article>${print(f,i)}<p>${f.note}</p></article>`).join('');
    show('journal',`<div class="paper-body">${heading('The last roll  ·  '+roll.count+' / 5','Photo journal')}
      <p class="quiet">${roll.ending?'Both years, one roll.':'Next stop: '+goal(stage()).place+' · '+year(goal(stage()).era)}</p>
      <div class="roll-actions">${button('back','Return',true)}${active?button('reset-position','Back to checkpoint'):''}${button('home','Menu')}</div>
      ${content||'<p>Your prints will appear here. Find a gold crane to take your first photo.</p>'}
      </div>`);
  }
  function develop(message='') {
    show('develop',`<div class="paper-body">${heading('Yum Yum  /  2126','The contact sheet')}
      <p>“Read it by the clock.” Select the prints from earliest to latest, ignoring the year. Select a numbered print to remove it.</p>
      <div class="contact-sheet">${frames.map((f,i)=>{
        const n=order.indexOf(i);
        return `<button type="button" data-do="sort" data-index="${i}" aria-pressed="${n>=0}">${print(f,i)}<b>${n<0?'':n+1}</b></button>`;
      }).join('')}</div>
      <p id="order-status" aria-live="polite">${message||order.length+' of 5 placed'}</p>
      <div class="roll-actions">${button('clear','Clear order')}${button('journal','Journal')}${button('home','Menu')}</div></div>`);
  }
  function sort(index) {
    const pos=order.indexOf(index);
    if(pos>=0)order.splice(pos,1);else order.push(index);
    if(inOrder(order)) {
      roll.developed=true;save();
      show('message',`<div class="intro-plate"><img src="${image('yum',1)}" alt="West entrance to Yum Yum"></div>
       <div class="paper-body">${heading('Five frames  /  One message','“Save me the window seat.”')}
       <p>The words are scratched into the edges of the prints. The last frame is still blank.</p>
       <p class="quiet">${active?'Go inside, turn left down the centre aisle and follow the marker to the round tables.':'At the window table, the viewfinder splits into two years.'}</p>
       <div class="roll-actions">${button('next',active?'Find the table':'At the table',true)}${button('home','Menu')}</div></div>`);
      return;
    }
    develop(order.length===5?'Not quite. Start with the morning print, then follow the times.':'');
    panel.querySelector('[data-index="'+index+'"]').focus({preventScroll:true});
  }
  function align() {
    if(!roll.developed)return;
    show('align',`<div class="paper-body">
      ${heading('Yum Yum  /  Window table','One last exposure')}
      <p>Slide the lower print until the two halves of the dining hall line up. Match the gold marks, then take the photo.</p>
      <div class="split-photo" id="split">
        <img src="${image('table',0)}" alt="The tables in 2026">
        <div class="lower-print"><img src="${image('table',1)}" alt="The same tables a century later"></div>
        <span>2026</span><span>2126</span>
      </div>
      <label class="align-controls"><span aria-hidden="true">←</span>
        <input id="focus-dial" type="range" min="-24" max="24" value="17" aria-label="Move the lower photograph" aria-describedby="focus-note">
        <span aria-hidden="true">→</span></label>
      <div class="roll-actions">${button('shutter','Take photo',true)}${button('back',active?'Back to walk':'Menu')}
       <span id="focus-note" role="status"></span></div></div>`);
    const dial=$('focus-dial'), shot=panel.querySelector('[data-do=shutter]');
    function adjust(){
      const value=dial.valueAsNumber, matched=frameAligned(value);
      $('split').style.setProperty('--offset',(matched?0:value*.65)+'%');
      $('split').classList.toggle('aligned',matched);
      shot.disabled=!matched;
      const hint=matched?'In focus':value>0?'Move left':'Move right';
      if($('focus-note').textContent!==hint)$('focus-note').textContent=hint;
    }
    dial.oninput=adjust;
    adjust();
    dial.focus({preventScroll:true});
  }
  function choice() {
    if(!roll.developed)return;
    const word=frames.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(f=>f.word).join(' ');
    show('choice',`<div class="intro-plate"><img src="${image('table',1)}" alt="Yum Yum in 2126"></div>
      <div class="paper-body">${heading('Message recovered','“'+word.toLowerCase().replace(/^s/,'S')+'.”')}
      <p>You find your old table. The camera has just enough film for one reply. Who gets the last picture?</p>
      <div class="roll-actions">${button('send','Send it to 2026',true)}${button('leave','Leave it in 2126')}</div></div>`);
  }
  function finish(key) {
    if(screen!=='choice'||!roll.developed)return;
    roll.ending=key;
    if(!roll.unlocked.includes(key))roll.unlocked.push(key);
    active=false;
    save();sound.shutter();
    if(walk)walk.finished();
    ending();
  }
  function ending() {
    const e=roll.ending==='send'?0:1, data=endings[roll.ending];
    sound.mix(e);
    show('ending',`<div class="intro-plate"><img src="${image('table',e)}" alt="The table in ${year(e)}">${bird}</div>
      <div class="paper-body">${heading('Story complete  ·  '+year(e),data.title)}
      <p>${data.text}</p><p class="quiet">5 / 5 photos  ·  ${roll.unlocked.length} / 2 endings  ·  TAR UMT — The Campus After</p>
      <div class="roll-actions">${button('home','Main menu',true)}${button('another','Other ending')}${button('restart','Play again')}${button('journal','Journal')}</div>
      </div>`);
  }
  function back(){
    if(screen==='journal') {
      if(previous==='develop')return develop();
      if(previous==='ending')return ending();
      if(previous==='camera' || !active)return camera();
    }
    if(active)resume();else home();
  }
  const actions={
    begin:()=>begin(), home, back, mode:()=>{mode.checked=!mode.checked;intro();},
    next:()=>active?resume():camera(), journal, time:()=>{era=1-era;camera();},
    hint:()=>{hinted=true;camera();}, expose, develop:()=>develop(),
    clear:()=>{order=[];develop();}, send:()=>finish('send'), leave:()=>finish('leave'),
    shutter:()=>{
      if(screen!=='align'||!frameAligned($('focus-dial').valueAsNumber))return;
      sound.shutter();choice();
    },
    another:choice,
    restart:()=>{roll={...newRoll(),unlocked:roll.unlocked};save();intro();},
    'reset-position':()=>{panel.close();walk.spawn(stage(),era);}
  };
  panel.onclick=e=>{
    const b=e.target.closest('button[data-do]');
    if(!b)return;
    if(b.dataset.do==='sort')sort(Number(b.dataset.index));
    else actions[b.dataset.do]?.();
  };
  panel.oncancel=e=>{e.preventDefault();back();};
  panel.onkeydown=e=>{
    if(!panel.open)return;
    e.stopPropagation();
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='KeyT'&&screen==='camera')actions.time();
    if(e.code==='KeyJ'&&screen==='camera')journal();
  };
  start.onclick=()=>{
    era=Number($('future').getAttribute('aria-pressed')==='true');
    if(active&&!mode.checked)return resume();
    if(roll.ending)return ending();
    if(roll.started)return begin();
    intro();
  };
  sync();
  return {
    get stage(){return stage();},
    get count(){return roll.count;}, get active(){return active;}, get modal(){return panel.open;},
    get plate(){return image('entrance',1);},
    connect(adapter){walk=adapter;},
    setup(deferred,available){
      allow3D=available;
      mode.checked=deferred;
      mode.disabled=!available;
      if(!available)mode.closest('label').hidden=true;
    },
    begin,
    leave(){
      active=false;
      $('walk-story').hidden=true;
      sync();
    },
    open(type,currentEra) {
      era=currentEra;
      screen='walk';
      walk.pause();
      $('entry').hidden=true;
      sound.mute(false);
      if(type==='journal') journal(); else camera();
    }
  };
}
