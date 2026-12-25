// Player preference only: no tracking, no server and no automatic music.
export const AUDIO_SETTINGS_KEY='tarumt.player.audio.v1';
export const DEFAULT_AUDIO_SETTINGS=Object.freeze({muted:false,volume:1,atmosphere:false});
export function audioPreferences(value={}){
 const n=typeof value?.volume==='number'&&Number.isFinite(value.volume)?value.volume:1;
 return {muted:value?.muted===true,volume:Math.max(0,Math.min(1,n)),atmosphere:value?.atmosphere===true};
}
export function loadAudioPreferences(storage){
 try{return audioPreferences(JSON.parse(storage?.getItem(AUDIO_SETTINGS_KEY)??'null'));}catch{return {...DEFAULT_AUDIO_SETTINGS};}
}
export function storeAudioPreferences(storage,value){
 const settings=audioPreferences(value);
 try{storage?.setItem(AUDIO_SETTINGS_KEY,JSON.stringify(settings));}catch{/* private browsing is still playable */}
 return settings;
}
export function ambientLevels(space={},night=0,rain=0,atmosphere=false){
 const unit=q=>Number.isFinite(q)?Math.min(1,Math.max(0,q)):0;
 const roof=unit(space.roof),n=unit(night),r=unit(rain),enabled=Number(atmosphere===true),shelter=1-.62*roof;
 return {
  // Quiet traffic is the current default. Optional atmosphere is deliberately
  // much softer than effects and is never enabled merely by changing time.
  cars:.105*(1-.65*roof)*(enabled?.77:1),
  day:enabled*.073*(1-n)*(1-.70*r)*shelter,
  night:enabled*.060*n*(1-.55*r)*shelter,
  rain:enabled*.085*r*shelter,
  train:enabled*.055*unit(space.train)
 };
}
