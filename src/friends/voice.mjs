import {serverAudio} from './relay.mjs';
import {micActivity,watchDirectMic} from './mic-activity.mjs';

// Joining a game never creates a peer, speaker or microphone. Server audio
// is a separate opt-in and never inherits a track from a direct call.
export function roomVoice({id,publicRoom=false,iceServers,send,sendAudio,changed,notice}){
 const peers=new Map(),blocked=new Set();
 let members=[],listening=false,track=null,pending=false,closed=false,generation=0,relay=null;
 let activity,unwatch,speaking=false;
 const supported=!!(sendAudio&&window.isSecureContext&&window.AudioContext&&window.AudioWorkletNode);
 function model(){
  const joined=members.filter(p=>p.id!==id&&p.listening&&p.relay).length;
  return {listening,on:!!track,speaking,pending,blocked:relay?relay.blocked:blocked.size>0,
   viaServer:!!relay,canRelay:supported&&!relay,joined,
   total:relay?joined:peers.size,failed:[...peers.values()].some(p=>p.failed),
   connected:relay?joined:[...peers.values()].filter(p=>p.pc.connectionState==='connected').length};
 }
 const update=()=>changed(model());
 function announce(){
  send({type:'mic',enabled:!!track,listening,...(relay&&{relay:true})});
  update();
 }
 function drop(other){
  const peer=peers.get(other);
  if(!peer)return;
  peers.delete(other);blocked.delete(peer.audio);
  clearTimeout(peer.timeout);peer.pc.close();peer.audio.srcObject=null;peer.audio.remove();
 }
 async function play(audio){
  try{await audio.play();blocked.delete(audio);}
  catch{if(audio.isConnected)blocked.add(audio);}
  if(!closed)update();
 }
 function add(other){
  if(peers.has(other))return peers.get(other);
  // The operator may supply TURN credentials or a private STUN service.
  let pc;
  try{
   pc=new RTCPeerConnection({iceServers:iceServers??[{urls:'stun:stun.l.google.com:19302'}]});
  }catch{
   leave();notice('Voice is unavailable. Check the server’s voice settings. Chat is still available.');
   return;
  }
  const audio=document.createElement('audio');
  audio.hidden=true;audio.autoplay=true;audio.setAttribute('playsinline','');audio.dataset.friend=other;
  document.body.append(audio);
  const peer={pc,audio,sender:null,waiting:[],chain:Promise.resolve()};
  peers.set(other,peer);
  const active=()=>listening&&peers.get(other)===peer;
  function failed(){
   if(active()){peer.failed=true;update();}
  }
  peer.timeout=setTimeout(()=>{if(pc.connectionState!=='connected')failed();},15000);
  peer.enqueue=work=>{peer.chain=peer.chain.then(()=>active()&&work()).catch(failed);};
  pc.ontrack=e=>{
   if(!active()||e.track.kind!=='audio')return;
   audio.srcObject=e.streams[0]||new MediaStream([e.track]);
   play(audio);
  };
  pc.onicecandidate=({candidate})=>{
   if(active()&&candidate?.candidate)send({type:'signal',to:other,candidate:candidate.toJSON()});
  };
  pc.onconnectionstatechange=()=>{
   if(!active())return;
   if(pc.connectionState==='connected'){peer.failed=false;clearTimeout(peer.timeout);}
   if(['failed','disconnected'].includes(pc.connectionState))failed();
   update();
  };
  async function describe(offer){
   const data=offer?await pc.createOffer():await pc.createAnswer();
   await pc.setLocalDescription(data);
   if(active())send({type:'signal',to:other,description:pc.localDescription.toJSON()});
  }
  // A stable initiator and one sendrecv audio transceiver avoid offer races
  // and allow muting or switching from listening to speaking without SDP churn.
  peer.receive=({description,candidate})=>peer.enqueue(async()=>{
   if(description){
    if(description.type!==(id<other?'answer':'offer'))return;
    await pc.setRemoteDescription(description);
    if(!active())return;
    for(const ice of peer.waiting.splice(0))await pc.addIceCandidate(ice);
    if(description.type==='offer'){
     // The answerer must reuse the transceiver created by the remote offer.
     // A second local transceiver would leave the negotiated line recvonly.
     const line=pc.getTransceivers().find(t=>t.mid!==null&&t.receiver.track.kind==='audio');
     if(!line||!active())return failed();
     line.direction='sendrecv';peer.sender=line.sender;
     if(track)await line.sender.replaceTrack(track);
     await describe(false);
    }
   }else if(candidate){
    if(pc.remoteDescription)await pc.addIceCandidate(candidate);
    else if(peer.waiting.length<64)peer.waiting.push(candidate);
   }
  });
  if(id<other)peer.enqueue(async()=>{
   const line=pc.addTransceiver('audio',{direction:'sendrecv'});
   peer.sender=line.sender;
   if(track)await line.sender.replaceTrack(track);
   await describe(true);
  });
  return peer;
 }
 function sync(players){
  members=players;
  if(!listening)return update();
  if(relay){relay.sync(members.filter(p=>p.id!==id));return update();}
  const otherIds=new Set(players.filter(p=>p.id!==id&&p.listening&&!p.relay).map(p=>p.id));
  for(const other of peers.keys())if(!otherIds.has(other))drop(other);
  for(const other of otherIds)if(listening&&!peers.has(other))add(other);
  update();
 }
 function listen(){
  if(closed)return false;
  if(relay){relay.play();return true;}
  if(publicRoom)return false;
  if(!window.isSecureContext||!window.RTCPeerConnection){
   notice('Voice needs a secure HTTPS game link or localhost and a browser with WebRTC. Chat is still available.');
   return false;
  }
  if(!listening){listening=true;announce();sync(members);}
  return listening;
 }
 function stop(){
  generation++;pending=false;
  unwatch?.();unwatch=null;
  relay?.stop();
  if(track){track.onended=null;track.stop();track=null;}
  activity?.stop();activity=null;
  for(const {sender} of peers.values())sender?.replaceTrack(null).catch(()=>{});
 }
 function leave(){
  stop();listening=false;
  relay?.close();relay=null;
  for(const other of peers.keys())drop(other);
  if(!closed)announce();
 }
 function useServer(){
  if(closed||relay||!supported)return;
  leave();
  try{relay=serverAudio({sendAudio,update});}
  catch{notice('Server audio is unavailable in this browser. You can still chat.');return;}
  listening=true;
  sync(members);announce();
 }
 async function toggleMic(){
  if(track||pending){stop();announce();return;}
  if(!listen())return;
  const request=++generation;pending=true;update();
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   if(request!==generation||closed){stream.getTracks().forEach(t=>t.stop());return;}
   track=stream.getAudioTracks()[0];
   if(!track)throw Error('No audio track');
   track.onended=()=>{stop();announce();notice('Microphone disconnected.');};
   activity=micActivity(active=>{
    speaking=active;
    if(!closed&&request===generation)update();
   });
   if(relay){
    await relay.capture(stream,activity.sample);
    if(request!==generation||closed)return;
   }else unwatch=watchDirectMic(stream,activity.sample);
   for(const {sender} of peers.values())sender?.replaceTrack(track).catch(()=>notice('Mic unavailable. Rejoin voice to retry.'));
  }catch(err){
   if(request!==generation||closed)return;
   stop();
   notice(err.name==='NotAllowedError'?'Allow microphone access in browser settings to talk. You can still listen.':'No microphone available. You can listen or use chat.');
  }
  pending=false;announce();
 }
 return {
  sync,listen,leave,toggleMic,model,useServer,
  play:()=>{relay?.play();for(const audio of blocked)play(audio);},
  audio(frame){relay?.receive(frame);},
  signal(msg){if(!publicRoom&&listening&&!relay&&msg.from!==id)add(msg.from)?.receive(msg);},
  dispose(){closed=true;leave();}
 };
}
