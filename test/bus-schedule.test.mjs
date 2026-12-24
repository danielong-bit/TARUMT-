import test from 'node:test';
import assert from 'node:assert/strict';
import {klBusClock,scheduleForDate,resolveBusSchedule,routesForSchedule,scheduledDepartures,nextScheduledDeparture,routeDescription,BUS_SCHEDULE_OPTIONS} from '../src/overview/bus-schedule.mjs';

const at=(date,time='00:00:00')=>Date.parse(date+'T'+time+'+08:00');
test('calendar uses Kuala Lumpur time and the latest exam PDF exact-date overrides',()=>{
 const clock=klBusClock(Date.parse('2026-12-24T16:01:02Z'));
 assert.deepEqual(clock,{date:'2026-12-25',time:'00:01:02',weekday:5,secondOfDay:62});
 for(const d of ['21','22','23'])assert.equal(scheduleForDate('2026-12-'+d).id,'exam_dec21_22_23');
 for(const d of ['24','28','29'])assert.equal(scheduleForDate('2026-12-'+d).id,'exam_dec24_28_29');
 for(const d of ['25','26','27'])assert.equal(scheduleForDate('2026-12-'+d).status,'no-service');
 for(const d of ['30','31'])assert.equal(scheduleForDate('2026-12-'+d).status,'unconfirmed');
 assert.equal(scheduleForDate('2027-01-04').status,'unconfirmed');
 assert.equal(scheduleForDate('2026-02-31').status,'unconfirmed');
 assert.equal(resolveBusSchedule('today',at('2026-12-25')).mode,'dated');
});
test('historical timetable variants preserve weekday, dated ranges and explicit no-service rules',()=>{
 assert.equal(scheduleForDate('2026-11-04').id,'semester_mon_thu');
 assert.equal(scheduleForDate('2026-11-06').id,'semester_friday');
 assert.equal(scheduleForDate('2026-11-07').id,'semester_saturday');
 assert.equal(scheduleForDate('2026-11-08').status,'no-service');
 assert.equal(scheduleForDate('2026-11-09').status,'unconfirmed');
 assert.equal(scheduleForDate('2026-10-12').id,'holiday_oct');
 assert.equal(scheduleForDate('2026-10-17').status,'no-service');
 assert.equal(scheduleForDate('2026-05-05').id,'study_may');
 assert.equal(scheduleForDate('2026-06-08').id,'orientation_mon_thu');
 assert.equal(scheduleForDate('2026-06-12').id,'orientation_friday');
 assert.equal(resolveBusSchedule('semester_friday',at('2026-12-25')).mode,'template');
 assert.equal(resolveBusSchedule('semester_friday',at('2026-11-06')).mode,'dated');
});
test('route filtering preserves direction, published boarding points, duplicates and anomalous times',()=>{
 const exam='exam_dec24_28_29';
 const wag=scheduledDepartures(exam,'wangsaMaju','outbound');
 assert.equal(wag[0].time,'10:30');
 assert.equal(wag[0].boarding,'Arena South Entrance Drop-off 2');
 assert.equal(wag.at(-1).time,'21:10');
 const mel=scheduledDepartures(exam,'melatiUtama','outbound');
 assert.equal(mel[0].time,'11:30');
 assert.equal(mel[0].boarding,'Bus Stop 3');
 assert.equal(scheduledDepartures(exam,'pv18TerataiGK','outbound')[0].boarding,'Bus Stop 4');
 assert.equal(scheduledDepartures(exam,'pv10_12','outbound')[0].boarding,'Bus Stop 1');
 assert.equal(scheduledDepartures(exam,'pv18TerataiGK','inbound').filter(row=>row.time==='07:45').length,2);
 assert.ok(scheduledDepartures(exam,'pv18TerataiGK','inbound').filter(row=>row.time==='07:45').every(row=>row.duplicate));
 assert.equal(scheduledDepartures('exam_dec21_22_23','pv18TerataiGK','inbound').filter(row=>row.time==='07:45').length,3);
 assert.ok(scheduledDepartures('semester_friday','wangsaMaju','outbound').find(row=>row.time==='14:05').conflict);
 assert.ok(scheduledDepartures('holiday_oct','wangsaMaju','outbound').find(row=>row.time==='17:00').conflict);
 assert.equal(scheduledDepartures('semester_saturday','pv10_12','outbound')[0].boarding,'Bus Stop 3 (then Bus Stop 1)');
 assert.equal(scheduledDepartures('semester_saturday','combinedMelatiPv18Pv','outbound').length,2);
 assert.equal(scheduledDepartures('orientation_mon_thu','melatiUtama','outbound')[0].boarding,'Arena South Entrance Drop-off 2');
 assert.deepEqual(routesForSchedule('holiday_oct'),['wangsaMaju','pv18TerataiGK','combinedMelatiPv']);
 assert.ok(!routesForSchedule(exam).includes('combinedMelatiPv'));
 assert.match(routeDescription(exam,'pv10_12','outbound'),/PV15 and PV16/);
 assert.deepEqual(scheduledDepartures(exam,'not-a-route','outbound'),[]);
 assert.deepEqual(scheduledDepartures(exam,'wangsaMaju','invalid'),[]);
});
test('only published dated departures produce real countdowns; no invented date or conflicted time',()=>{
 let next=nextScheduledDeparture({now:at('2026-12-24','10:29:30')});
 assert.equal(next.row.time,'10:30');assert.equal(next.secondsUntil,30);
 next=nextScheduledDeparture({now:at('2026-12-24','10:30:01')});
 assert.equal(next.row.time,'11:20');
 next=nextScheduledDeparture({now:at('2026-12-25','08:00:00')});
 assert.equal(next.date,'2026-12-28');assert.equal(next.row.time,'10:30');
 assert.equal(next.secondsUntil,3*86400+2.5*3600);
 assert.equal(nextScheduledDeparture({now:at('2026-12-29','22:00:00')}),null);
 assert.equal(nextScheduledDeparture({now:at('2026-12-30','06:00:00')}),null);
 next=nextScheduledDeparture({selection:'semester_friday',now:at('2026-12-25','14:00:00')});
 assert.equal(next.row.time,'14:15');assert.equal(next.status,'template');assert.equal(next.date,null);
 next=nextScheduledDeparture({selection:'semester_friday',now:at('2026-11-06','14:00:00')});
 assert.equal(next.row.time,'14:15');assert.equal(next.status,'scheduled');
 assert.equal(nextScheduledDeparture({selection:'exam_dec26',now:at('2026-12-25')}),null);
});
test('all published timetable choices have readable English labels and valid times',()=>{
 for(const [id,title] of BUS_SCHEDULE_OPTIONS){
  assert.doesNotMatch(title,/\p{Script=Han}/u);
  if(id==='today')continue;
  const result=resolveBusSchedule(id,at('2026-12-25'));
  if(result.status!=='scheduled')continue;
  for(const route of routesForSchedule(id))for(const direction of ['inbound','outbound']){
   const rows=scheduledDepartures(id,route,direction);
   assert.ok(rows.every(row=>/^([01]\d|2[0-3]):[0-5]\d$/.test(row.time)&&row.minutes>=0&&row.minutes<1440));
   assert.ok(rows.every((row,i)=>i===0||rows[i-1].minutes<=row.minutes));
  }
 }
});
