import test from 'node:test';
import assert from 'node:assert/strict';
import {campusPlan,filterPlaces} from '../src/overview/plan.mjs';
import {busBayFrame,busBayOffsets} from '../src/bus-bays.mjs';
import {destinations} from '../src/overview/navigate.mjs';
import {routesForSchedule} from '../src/overview/bus-schedule.mjs';

const {places,wings}=campusPlan();
const find=q=>filterPlaces(places,q)[0];

test('First Lunch wording, multilingual signs and food outlets lead to the existing entrances',()=>{
 for(const q of ['Main Library','main  LIBRARY','Library','图书馆','圖書館','Perpustakaan']){
  assert.equal(find(q).arrival,'library',q);
 }
 for(const q of ['Main Gate','Pintu Utama','正門'])assert.equal(find(q).arrival,'gate-1',q);
 for(let i=1;i<=7;i++){
  for(const q of ['Pintu '+i,'PINTU-'+i,'Gate '+i,i+'号门',i+'號門'])assert.equal(find(q).arrival,'gate-'+i,q);
 }
 for(const q of ['canteen','YumYum canteen','Block L','Juiceee','TAR Mini Mart'])assert.equal(find(q).arrival,'yum-yum',q);
});

test('numbered DK searches highlight individual roofs and only offer modeled rooms',()=>{
 assert.equal(find('DK 1–8').arrival,'dk-walk');
 for(let i=1;i<=8;i++){
  const wing=wings.find(w=>w.name==='DK '+i);
  const p=find('DK '+i);
  for(const q of ['dk'+i,'DK 0'+i,'Lecture Hall '+i,'Dewan Kuliah '+i,'阶梯教室 '+i])assert.equal(find(q),p,q);
  assert.equal(p.label,wing.name);
  assert.deepEqual([p.x,p.z,p.h],[wing.x,wing.z,wing.h]);
  assert.equal(p.start,[2,6].includes(i)?'dk'+i:'dk-walk');
  assert.equal(p.route,'dk-walk');
  assert.match(p.detail,/shared DK walkway/);
 }
 assert.equal(find('DK A').title,'Lecture Hall A');
 assert.equal(find('ＤＫ－２').start,'dk2');
});

test('numbered bus results follow the shelter geometry and use only the boarding kerb for the start',()=>{
 const bays=find('Bus Stops');
 assert.equal(bays.start,'bus-bay-2');
 for(let i=1;i<=5;i++){
  const p=find('Bus Stop '+i);
  assert.equal(p,bays.details[i-1]);
  for(const q of ['BUS '+i,'bus bay '+i,'巴士站'+i,'Perhentian Bas '+i])assert.equal(find(q),p,q);
  assert.deepEqual([p.x,p.z],busBayFrame(0,busBayOffsets[i-1]));
  assert.equal(p.start,'bus-bay-2');
  assert.equal(p.walk,i===2?'Walk from here':'Walk from Bus Stop 2');
 }
 assert.equal(places.filter(p=>p.arrival).length,destinations.length);
 for(const q of ['DK 0','DK 9','Bus Stop 6','Pintu 8','zzz nonexistent'])assert.deepEqual(filterPlaces(places,q),[],q);
});

test('student queries and off-campus route names open the correct tools without false map pins',()=>{
 assert.deepEqual(filterPlaces(places,'timetable').map(p=>p.action),['student','shuttle']);
 for(const q of ['orientation','new student','课表','Student Intranet'])assert.equal(find(q).action,'student',q);
 for(const q of ['Bus timetable','shuttle','Bus schedule'])assert.equal(find(q).action,'shuttle',q);
 for(const [q,route] of [['Wangsa Maju','wangsaMaju'],['LRT Wangsa Maju','wangsaMaju'],['Melati Utama','melatiUtama'],['Teratai Residency','pv18TerataiGK'],['PV12','pv10_12']]){
  const result=find(q);
  assert.equal(result.action,'shuttle',q);
  assert.equal(result.route,route,q);
  assert.ok(routesForSchedule('today').includes(route));
  assert.equal(result.x,undefined);assert.equal(result.arrival,undefined);
 }
 assert.equal(places.some(p=>/Wangsa Maju/i.test(p.title+p.keywords)),false);
 assert.equal(find('Taman Melati').arrival,'melati');
});
