import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {isRegionalWeeklyEvent,weeklyEventLane} from '../lib/weekly-calendar.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const events=read('../lib/events.json'), posters=read('../lib/posters.json'), get=id=>events.find(e=>e.id===id);
test('January GO Pass and Gone Fishing use confirmed official windows',()=>{
 for(const [id,start,end,endTime] of [['go-pass-january-2027','2027-01-05','2027-02-02','10:00'],['gone-fishing-2027','2027-01-19','2027-01-25','20:00']]){
  const e=get(id);assert.ok(e);assert.equal(e.confirmation,'confirmed');assert.equal(e.start,start);assert.equal(e.end,end);assert.equal(e.startTime,'10:00');assert.equal(e.endTime,endTime);assert.match(e.source,/pokemongo\.com\/news\//);assert.equal(isRegionalWeeklyEvent(e),false);
 }
 assert.match(get('gone-fishing-2027').detail,/Party Play/);
});
test('Inteleon makeup remains regional and belongs to the Events lane',()=>{
 const e=get('inteleon-makeup-2027-01-17');assert.equal(e.confirmation,'confirmed');assert.equal(e.start,'2027-01-17');assert.equal(e.end,e.start);assert.equal(e.startTime,'14:00');assert.equal(e.endTime,'17:00');assert.match(e.zone,/GMT\+8 to GMT\+14/);assert.equal(isRegionalWeeklyEvent(e),true);assert.equal(weeklyEventLane(e),'events');
});
test('confirmed event artwork is backed by deployed original files',()=>{
 for(const id of ['go-pass-january-2027','gone-fishing-2027','schedule-2027-01-09-super-mega-raid-day']){
  const e=get(id);assert.equal(e.poster,posters[id]);assert.equal(e.posterType,'custom');assert.ok(existsSync(new URL('../public'+e.poster,import.meta.url)));
 }
});
test('tour evolution and research deadlines retain distinct dates',()=>{
 const e=get('schedule-2027-02-27-go-tour-alola-global');assert.match(e.detail,/50 Type: Null Candy/);assert.match(e.detail,/20 buddy hearts/);assert.match(e.detail,/Feb 22/);assert.match(e.detail,/Mar 1/);
 assert.equal(get('duolingo-timed-research-2026').endTime,'23:59');assert.equal(get('adidas-pokemon-research-2026').endTime,'20:00');
});
test('Battle League rotations maintain official PST timing and cup names',()=>{
 const rows=events.filter(e=>e.id.startsWith('gbl-daydream-'));assert.ok(rows.length);
 for(const e of rows){assert.equal(e.zone,'America/Los_Angeles');assert.equal(e.startTime,'13:00');assert.equal(e.endTime,'13:00');}
 assert.match(get('gbl-daydream-2027-01-05').name,/Fighting Cup: Great League Edition/);
});
