// DOM and WebGL trace checks shared with the diagnostic's CPU regression.
function recoveryReveal(states,duringLoss,restore){
 // The capture listener may sample the still-closed loader BEFORE the app's
 // loss listener opens it. Only the first close after observed open is a
 // reveal. Reject a close during the loss interval rather than skipping it.
 const close=states.find(s=>s.t>duringLoss.t&&!s.open);
 return close&&close.t>=restore.t&&close.epoch===restore.epoch?close:null;
}
function walkingPreparationFence(post,states,duringLoss,restore,reveal){
 if(!reveal)return null;
 const paused=states.find(s=>s.t>=restore.t&&s.t<=reveal.t&&s.epoch===restore.epoch&&s.entryPaused);
 if(!paused)return null;
 // The preparation fence must certify the actual draw generation seen at
 // the newly restored cover (not a preceding shader-only draw). Require
 // submission and completion after restoration and before that cover.
 return post.filter(f=>!f.overview&&f.epoch===restore.epoch&&f.t>=restore.t&&f.lastDrawAt>=restore.t&&f.drawSerial>restore.drawSerial&&f.drawSerial===paused.drawSerial&&f.complete!==null&&f.complete<=paused.t).sort((a,b)=>b.t-a.t)[0]??null;
}
module.exports={recoveryReveal,walkingPreparationFence};
