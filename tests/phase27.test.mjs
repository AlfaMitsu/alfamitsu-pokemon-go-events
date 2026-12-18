import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditSchedule} from '../lib/smart-event-v10.mjs';
import {isUnconfirmedWeeklyEvent,weeklyEventLane} from '../lib/weekly-calendar.mjs';
const events=JSON.parse(readFileSync(new URL('../lib/events.json',import.meta.url),'utf8'));
const lookup=id=>events.find(e=>e.id===id);
const official='https://pokemongo.com/news/example';
const today='2026-12-18';
test('confirmed January announcements retain stable IDs and hours',()=>{
 for(const id of ['schedule-2027-01-02-treecko-community-day-classic','schedule-2027-01-09-super-mega-raid-day','schedule-2027-01-16-charcadet-community-day']){
  const e=lookup(id);assert.ok(e);assert.equal(e.confirmation,'confirmed');assert.equal(isUnconfirmedWeeklyEvent(e),false);assert.equal(e.startTime,'14:00');assert.equal(e.endTime,'17:00');assert.match(e.source,/^https:\/\/pokemongo\.com\/news\//);
 }
 assert.equal(weeklyEventLane(lookup('schedule-2027-01-09-super-mega-raid-day')),'events');
});
test('superseded schedules are retained and point to a live replacement',()=>{
 for(const id of ['schedule-2026-12-19-raid-day','schedule-2027-01-16-community-day','schedule-2027-02-27-go-tour-alola-masterwork-poipole']){
  const e=lookup(id);assert.ok(e?.supersededBy);assert.ok(lookup(e.supersededBy));assert.equal(Boolean(lookup(e.supersededBy).supersededBy),false);
 }
 assert.match(lookup('schedule-2027-02-27-go-tour-alola-global').detail,/no expiration/);
});
test('accuracy audit distinguishes source provenance, conflicting hours and duplicate schedules',()=>{
 const a={id:'a',name:'Community Day',start:'2027-01-16',end:'2027-01-16',source:official,confirmation:'confirmed',startTime:'14:00',endTime:'17:00'};
 const rows=[a,{...a,id:'b',name:'Charcadet Community Day'},{...a,id:'c',zone:'Asia/Tokyo'},{...a,id:'d',supersededBy:'a'},{...a,id:'e',source:'https://evil.test/news/pretend',endTime:'12:00'},{...a,id:'f',source:'https://leekduck.com/events/',startTime:'27:00'},{...a,id:'g',source:official,confirmation:'unconfirmed',startTime:undefined}];
 const before=structuredClone(rows),findings=auditSchedule(rows,today);
 assert.deepEqual(rows,before);assert.ok(findings.some(x=>x.id==='b'&&x.kind==='duplicate-schedule'));assert.ok(!findings.some(x=>x.id==='c'&&x.kind==='duplicate-schedule'));assert.ok(!findings.some(x=>x.id==='d'));assert.ok(findings.some(x=>x.id==='e'&&x.kind==='confirmation'));assert.ok(findings.some(x=>x.id==='e'&&x.kind==='hours'));assert.ok(findings.some(x=>x.id==='f'&&x.kind==='confirmation'));assert.ok(findings.some(x=>x.id==='f'&&x.kind==='hours'));assert.ok(findings.some(x=>x.id==='g'&&x.kind==='unconfirmed'));
});
test('regional corrections respect official dates and venues',()=>{
 assert.equal(lookup('ev054').zone,'Asia/Manila');assert.equal(lookup('ev054').endTime,'22:00');assert.equal(lookup('gwangju-fossil-museum-2026').zone,'Asia/Seoul');
 assert.equal(lookup('schedule-2026-12-11-ana-blue-pokemon-jet').startTime,'13:00');
 assert.equal(lookup('ev059').startTime,'17:00');
 assert.equal(lookup('ev060').confirmation,'unconfirmed');
 assert.equal(lookup('gone-fishing-2027').confirmation,'unconfirmed');
 assert.equal(lookup('ev049').startTime,undefined);
});
test('all event IDs are unique and active replacement links valid',()=>{
 assert.equal(new Set(events.map(e=>e.id)).size,events.length);
 assert.equal(auditSchedule(events,today).filter(e=>e.kind==='supersession'||e.kind==='duplicate').length,0);
});
