// Recordings are optional. Place e.g. warn.mp3 and warn-kids.ogg in public/audio/voices.
// A Kids line with a different transcript never falls back to the adult recording.
const bank={};
function group(speaker,lines){
 for(const [key,[text,kids=text]] of Object.entries(lines)){
  const paths=name=>['mp3','ogg'].map(ext=>'audio/voices/'+name+'.'+ext);
  bank[key]={speaker,text,kids,urls:paths(key),kidsUrls:paths(key+'-kids')};
 }
}
group('Security',{
 warn:['Eh boy! Pakai selipar datang college ah?','Please wear long pants, shoes and your ID at Gate 1.'],
 repeat:['Long pants susah sangat ke?','Long pants next time, okay?'],
 dsa:['Again you ah? Follow me to DSA!','Let’s go change first.'],
 chase:['Oi! Jangan lari lah!','Please stop a moment!'],
 chase2:['Aiyo, every time also you run!','Wait for me, please!'],
 chase3:['You training for marathon ah? Stop lah!','Slow down, friend!'],
 drag:['Outside first lah. Go change!','Let’s change outside.'],
 drag2:['Same slippers again? Back to the gate!','Let’s try trainers.'],
 drag3:['Third time already. DSA knows your size!','Back to the gate, please.'],
 approve:['ID ready, kasut okay. Masuk lah!']
});
group('Librarian',{library:['Shhh! Long pants and ID please. Even the slippers are noisy lah.']});
group('Arena staff',{arena:['Eh, trainers only on the track!']});
group('DTAR staff',{dtar:['Formal hall, boss. Student ID and proper shoes please.']});
group('Student',{
 stain:['Woi! My shirt all tea already!'],sticky:['Eh, my shoes sticky already lah!'],
 bump1:['Eh watch out lah!','Careful, let’s share the path!'],
 bump2:['Oi, blind ah?!','Careful, let’s share the path!'],
 bump3:['Walao, you doing this on purpose right?!','Careful, let’s share the path!'],
 drop:['Aiyo! My phone!'],beg:['Bro give back lah, I need to scan attendance!'],
 thanks:['Thanks lah! Next time slow down, can?'],plead:['Eh don’t throw ah!'],
 warnBin:['Eh faster grab him, he going to throw inside bin!','Quick, help rescue the phone!'],
 sad:['My phone... my assignment inside...'],queue:['Eh, queue starts behind us lah!'],
 record:['Eh record first, upload TAR UMT Confessions!'],viral:['Confirm viral on Confessions!'],
 laugh:['Haha!'],airdrop:['Eh, how did Grab deliver from the sky?!']
});
group('Cleaner',{sweep:['Aiya, every day people drop phone here...'],mop:['Aiya! I just mop this floor only!']});
group('Auntie',{
 usual:['Same as usual ah? Coming!'],
 tea:['Teh Ice coming ah! Look up!'],umbrella:['Foldable Umbrella coming ah! Look up!'],
 pants:['Borrowed Long Pants coming ah! Look up!'],selipar:['Selipar (Pair) coming ah! Look up!'],
 pack:['Tissue Pack coming ah! Look up!'],chat:['Welcome, come again ah!'],doubleBag:['Steady lah, double bag for you!']
});
group('From the stall',{
 tissue:['Bro got tissue ah? Yum Yum sells a pack!'],
 tissueThanks:['Wah, saved my life lah! Five stars for delivery!']
});
group('Campus PA',{pa:['Attention please. The campus shuttle is arriving at Gate 1.']});
group('01:23',{
 behind:['The one behind you is looking too.','Night shuttle is resting.'],
 steps:['Those footsteps are not yours.','Keep counting your steps.'],
 whisper:['Why did you sign twice?','Another signature?'],
 anomaly:['You missed the last bus. Or did you?','The night shuttle is on its way.']
});
export const voiceBank=Object.freeze(bank);

export function voiceFiles(available){
 const files=new Set(available),result={};
 for(const [key,line] of Object.entries(bank)){
  for(const [suffix,urls] of [['',line.urls],['-kids',line.kidsUrls]]){
   const path=urls.find(p=>files.has(p));
   if(path)result[key+suffix]=path;
  }
 }
 return result;
}
export function voiceLine(key,kids=false){
 const line=voiceBank[key];
 if(!line)return;
 return {speaker:line.speaker,text:kids?line.kids:line.text,
  variant:kids&&line.kids!==line.text?key+'-kids':key};
}
