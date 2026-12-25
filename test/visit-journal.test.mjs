import test from 'node:test';
import assert from 'node:assert/strict';
import {VISIT_KEY,JOURNAL_STOPS,makeVisitJournal} from '../src/visit-journal.mjs';
import {makeCampusStory,STORY_KEY} from '../src/campus-story.mjs';
import {guideArrivals} from '../src/guide-travel.mjs';
import {gateEntranceSpawn,gateEntranceYaw} from '../src/gate-alignment.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {destinations,planWalk} from '../src/overview/navigate.mjs';
import {moreMenuEntries,openPlayerMore,openVisitJournal} from '../src/overview/player-discovery.mjs';
const rows=guideArrivals({v9:true,gate:gateEntranceSpawn,gateYaw:gateEntranceYaw});
const node=key=>rows.find(n=>n.key===key);
const places=campusPlan().places;
function store(initial={}){const db=new Map(Object.entries(initial));let writes=0;return {getItem:k=>db.get(k)??null,setItem(k,v){writes++;db.set(k,v);},writes:()=>writes};}
function ui(){
 const ctx={nodes:new Map(),head:{attrs:{},setAttribute(k,v){this.attrs[k]=v;},focus(args){this.focusArgs=args;}}};
 ctx.panel=(section,title,html)=>{Object.assign(ctx,{section,title,html});ctx.nodes.clear();for(const [,id] of html.matchAll(/id="oa-([^"]+)"/g))ctx.nodes.set(id,{});return {querySelector:q=>q==='.oa-title strong'?ctx.head:null};};
 ctx.el=id=>ctx.nodes.get(id);return ctx;
}
test('journal is disabled and read-only until explicit opt in, even at the entrance',()=>{
 const disk=store(),j=makeVisitJournal(disk);j.register(rows);
 assert.equal(j.active(),false);assert.equal(j.sample(node('gate-1'),true),null);assert.equal(disk.writes(),0);
 assert.deepEqual(j.snapshot().visited,[]);assert.equal(j.snapshot().enabled,false);
 const c=ui();openVisitJournal(c,{journal:j,places,onDirections:()=>assert.fail(),onBack:()=>{}});
 assert.match(c.html,/Explore at your own pace/);assert.match(c.html,/0 of 5/);assert.ok(c.el('visit-toggle'));assert.equal(c.el('visit-next'),undefined);assert.equal(disk.writes(),0);
 c.el('visit-toggle').onclick();assert.equal(j.active(),true);assert.equal(disk.writes(),1);assert.equal(j.snapshot().enabled,true);
});
test('visit matching uses actual registered arrival support, no overflight, other floor or off-route position',()=>{
 const disk=store(),j=makeVisitJournal(disk);j.register(rows);j.setEnabled(true);
 const library=node('library');
 assert.equal(j.sample(library,false),null);
 assert.equal(j.sample({...library,supportId:'roof'},true),null);
 assert.equal(j.sample({...library,x:library.x+4.01},true),null);
 assert.equal(j.sample({...library,x:NaN},true),null);
 assert.equal(j.sample({...library,supportId:'campus-bus-passenger'},true),null);
 assert.deepEqual(j.sample({...library,x:library.x+3.99,era:1},true),{key:'library',label:'Library',count:1,total:5});
 assert.equal(j.sample({...library,era:0},true),null);assert.equal(disk.writes(),2);
 const copy=j.snapshot();copy.visited.push('rimba');assert.deepEqual(j.snapshot().visited,['library']);
});
test('all five actual named map arrivals exist and routes end at the journal arrival points',()=>{
 for(const s of JOURNAL_STOPS){
  const n=node(s.key);assert.ok(n,s.key);assert.ok(places.some(p=>p.arrival===s.key),s.key);assert.ok(destinations.includes(s.key),s.key);
  const route=planWalk(s.key==='gate-1'?'library':'gate-1',s.key,s.label);assert.ok(route?.length>0,s.key);
  assert.ok(Math.hypot(n.x-route.points.at(-1)[0],n.z-route.points.at(-1)[1])<.01,s.key);
 }
 const disk=store(),j=makeVisitJournal(disk);j.register(rows);j.setEnabled(true);
 for(const [i,s] of JOURNAL_STOPS.entries()){const r=j.sample(node(s.key),true);assert.equal(r.count,i+1);assert.equal(r.total,5);}
 assert.equal(j.active(),false);assert.equal(disk.writes(),6);assert.deepEqual(j.snapshot().visited,JOURNAL_STOPS.map(s=>s.key));
 const c=ui(),info=openVisitJournal(c,{journal:j,places,onDirections:()=>assert.fail(),onBack:()=>{}});
 assert.equal(info.done,5);assert.equal(info.next,undefined);assert.match(c.html,/Campus tour complete/);assert.equal(c.el('visit-next'),undefined);
});
test('pause, reload, clear and storage-unavailable session stay separate from First Lunch',()=>{
 const disk=store(),story=makeCampusStory(disk);story.setEnabled(false);const storyRaw=disk.getItem(STORY_KEY);
 let j=makeVisitJournal(disk);j.register(rows);j.setEnabled(true);j.sample(node('gate-1'),true);j.setEnabled(false);
 j=makeVisitJournal(disk);j.register(rows);assert.equal(j.sample(node('library'),true),null);assert.deepEqual(j.snapshot().visited,['gate-1']);
 j.setEnabled(true);j.sample(node('library'),true);j.clear();assert.equal(j.snapshot().enabled,true);assert.deepEqual(j.snapshot().visited,[]);assert.equal(disk.getItem(STORY_KEY),storyRaw);
 const broken={getItem(){throw Error('disabled');},setItem(){throw Error('disabled');}};j=makeVisitJournal(broken);j.register(rows);j.setEnabled(true);assert.ok(j.sample(node('gate-1'),true));assert.equal(j.snapshot().persistent,false);
 const c=ui();openVisitJournal(c,{journal:j,places,onDirections:()=>{},onBack:()=>{}});assert.match(c.html,/only for this session/);
});
test('malformed or crafted storage becomes safe known IDs; unavailable support-ready stops omitted',()=>{
 const disk=store({[VISIT_KEY]:JSON.stringify({version:1,enabled:'true',visited:['gate-1','gate-1','unknown','<script>','__proto__']})});const j=makeVisitJournal(disk);j.register(rows,k=>k!=='dtar');
 assert.equal(j.snapshot().enabled,false);assert.deepEqual(j.snapshot().visited,['gate-1']);assert.ok(!j.snapshot().available.includes('dtar'));
 const c=ui(),info=openVisitJournal(c,{journal:j,places,onDirections:()=>{},onBack:()=>{}});assert.equal(info.total,4);assert.match(c.html,/1 of 4/);assert.doesNotMatch(c.html,/<script>|DTAR/);
 j.register([]);openVisitJournal(c,{journal:j,places,onDirections:()=>assert.fail(),onBack:()=>{}});assert.equal(c.el('visit-toggle'),undefined);assert.match(c.html,/No stops in this build/);
});
test('existing map actions and heading focus work; route next does not itself complete the stop',()=>{
 const disk=store(),j=makeVisitJournal(disk),hits=[],c=ui();j.register(rows);j.setEnabled(true);j.sample(node('gate-1'),true);
 openVisitJournal(c,{journal:j,places,from:'tour',onDirections:key=>hits.push(key),onBack:()=>hits.push('back'),confirmClear:()=>false});
 assert.match(c.html,/Plan route to Library/);assert.match(c.html,/Back to campus tours/);assert.match(c.html,/<progress max="5" value="1" aria-label="Campus visits"/);
 assert.equal(c.head.attrs.role,'heading');assert.deepEqual(c.head.focusArgs,{preventScroll:true});
 c.el('visit-next').onclick();c.el('visit-back').onclick();c.el('visit-clear').onclick();assert.deepEqual(hits,['library','back']);assert.deepEqual(j.snapshot().visited,['gate-1']);
 openVisitJournal(c,{journal:j,places,onDirections:()=>{},onBack:()=>{},confirmClear:()=>true});c.el('visit-clear').onclick();assert.deepEqual(j.snapshot().visited,[]);
});
test('journal is a player tool in public/offline/owner builds; owner tools and login boundary are unchanged',()=>{
 for(const options of [{protocol:'https:'},{protocol:'file:'},{owner:true,protocol:'https:'}]){
  const menu=moreMenuEntries(options);assert.equal(menu.player[1][0],'visits');const c=ui();let hits=0;
  openPlayerMore(c,{...options,actions:{visits:()=>hits++}});c.el('visits').onclick();assert.equal(hits,1);
  if(options.owner){assert.ok(c.html.indexOf('oa-studio')<c.html.indexOf('oa-visits'));assert.equal(c.el('login'),undefined);}
  else if(options.protocol==='file:'){assert.equal(c.el('login'),undefined);assert.equal(c.el('studio'),undefined);}
  else{assert.ok(c.html.indexOf('oa-visits')<c.html.indexOf('oa-login'));assert.equal(c.el('studio'),undefined);}
 }
});
