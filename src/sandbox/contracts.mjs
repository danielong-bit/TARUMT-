// One sandbox state per world. All subscriptions return a disposer and no
// events cross sessions, the network, or the player's real device.
export const flavours=Object.freeze(['Biasa','Kurang Manis','Kaw']);
export const propCatalog=Object.freeze({
 tea:{name:'Ikat Tepi Teh Ice',note:'Ikat tepi, ais lebih!',price:'4.50',detail:'Milk tea on ice · 3 sips',options:flavours},
 selipar:{name:'Selipar (Pair)',note:'Lepak mode on',price:'8.00',detail:'Blue pair · Wear or throw'},
 umbrella:{name:'Foldable Umbrella',note:'KL hujan again?',price:'15.00',detail:'Pocket size · Open or fold by hand'},
 pants:{name:'Borrowed Long Pants',note:'Settle dress code',price:'25.00',detail:'Auto-equip · Trainers and ID included'},
 tissue:{name:'Tissue Pack',note:'Save a friend!',price:'1.50',detail:'Pocket tissues · Find the occupied stall'}
});
// String constants for state.on(name, fn) / state.emit(name, payload).
// Anomalies: island, steps, message and shuttle carry a string. ghost and
// flashlight carry a boolean. reset clears live overlays when leaving night.
export const phoneAnomalyEvents=Object.freeze({
 island:'anomaly:island',steps:'anomaly:steps',message:'anomaly:message',
 shuttle:'anomaly:shuttle',ghost:'anomaly:ghost',reset:'anomaly:reset',flashlight:'phone:flashlight'
});
// Incidents carry {position:{x,y,z},location:string,actor?:CharacterAdapter}.
// time carries a preset id, festival a boolean. voice:play carries
// {key,position,speaker?,text?,id?}, sfx:play carries {key,position?}.
export const sandboxEvents=Object.freeze({
 escortPost:'chaos:escortedPost',bin:'chaos:phoneBinned',tissue:'chaos:tissuePassed',
 served:'chaos:orderServed',survived:'chaos:patrolComplete',
 spray:'player:sprayedNpc',hit:'player:seliparHit',spill:'player:spilledDrink',
 roaches:'player:cockroachChaos',alarm:'player:alarmTriggered',time:'timeMode:changed',
 festival:'festival:toggled',voice:'voice:play',sfx:'sfx:play'
});

// installX(ctx) -> {tick(dt,active),dispose()}. The integrator supplies
// {state,scene,camera,renderer,field,mover,world,actors,hud,point,offer,action,
//  ground,lock,restore,avatar,audio,player,mirrorFrame}.
// player = actual mutable walking feet. state.player = snapshot + inventory.
// world = shared extension Group, visible in current-era walk only.
// point(key,right=0,forward=0) -> Vector3 at the arrival relative to view.
// keys gate,library,arena,dtar,red,yum,citc,bus,h,rimba,pool,toilet.
// ground(x,z,nearY=0) -> surface Y. actors is Set of records:
// {actor:CharacterAdapter,role:string,root:Group,react?(kind:string)}.
// offer(id,label,position,callback,range=4.5,radius=.85,priority=0)
// each active tick for an aimed E/touch target. action(id,label,code,callback,
// priority=0) each tick for secondary buttons. code e.g. 'KeyV'. No direct
// DOM needed. ctx.mirrorFrame(camera,mesh) handles a throttled mirror frame.
// state.scene fields festival,flashlight,crouched,quality,reduceMotion,kids,
// machine,phase,phone; set scene.activity to owner id while input is locked.
// state.emit('phone:volume',0..1), scene.volume. Sound uses preference 'muted'.
