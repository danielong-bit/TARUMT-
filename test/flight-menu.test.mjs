import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {flightMenu,flightSelection,flightApproach} from '../src/flight-menu.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('only four explicit flight selections; each uses the correct existing approach and original options survive',()=>{
 assert.deepEqual(flightMenu.map(({action,approach,guided,legacy,includeCITC})=>[action,approach,guided,legacy,includeCITC]),[
  ['flight-start','gate-1',true,false,false],['extended-flight','gate-1',true,false,true],['legacy-flight','arena-roof',true,true,false],['manual-flight','arena-roof',false,false,false]
 ]);
 for(const row of flightMenu){assert.equal(flightSelection(row.action),row);assert.equal(flightApproach(row.action),row.approach);assert(Object.isFrozen(row));}
 assert.equal(flightSelection('library'),null);assert.equal(flightApproach('library'),'library');
});
test('both real menu entry surfaces use the shared action registry; restart preserves selected route and original exit safety',()=>{
 const html=read('../index.html'),main=read('../src/main.mjs'),portal=read('../src/overview/portal.mjs');
 for(const {action} of flightMenu)assert.equal((html.match(new RegExp('id="'+action+'"','g'))??[]).length,1);
 assert.match(html,/Extended flight · 3m 23s/);assert.match(portal,/approachKey=flightApproach\(key\)/);assert.match(portal,/flightMenu\.map/);
 assert.match(main,/flightMenu\)\$\(action\)\.onclick=\(\)=>startArenaFlight\(action\)/);
 assert.match(main,/startArenaFlight\(flight\.course\)/);assert.match(main,/createCampusTour\(p\.y,ground,\{includeCITC\}\)/);
 assert.match(main,/if\(!mover\.place\(p,\{x,z,id:'ground',bodyHeight:1\.76\}\)\)return false/);
 assert.match(main,/if\(next===duration&&!finishTour\(\)\)/);
 assert.match(main,/tourWeather\.mix\.speed/);assert.match(main,/if\(flight\?\.mode==='tour'\)\{setTourEra\(1-target\)/);
 for(const type of ['weather','period','speed','era'])assert.match(html,new RegExp('data-env="'+type+'"'));
});
