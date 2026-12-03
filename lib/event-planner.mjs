import {isDated,isValidDate} from './event-intelligence.mjs';
import {eventInstant} from './global-events.mjs';
export function planDay(events,date,priorities={},saved=new Set(),goal='all'){
 if(!isValidDate(date))return [];
 return events.filter(e=>isDated(e)&&e.start<=date&&e.end>=date).filter(e=>goal==='all'||goal==='saved'&&saved.has(e.id)||goal==='shiny'&&/shiny/i.test(e.detail||'')||goal==='stardust'&&/stardust/i.test(e.detail||'')).sort((a,b)=>(priorities[b.id]||0)-(priorities[a.id]||0)||Number(saved.has(b.id))-Number(saved.has(a.id))||a.name.localeCompare(b.name));
}
export function planOverlap(a,b){
 if(!isDated(a)||!isDated(b)||a.start>b.end||b.start>a.end)return 'none';
 const times=[a,b].flatMap(e=>[eventInstant(e.start,e.startTime,e.zone),eventInstant(e.end,e.endTime,e.zone)]);
 if(times.some(t=>t===null)||times[1]<times[0]||times[3]<times[2])return 'date';
 return times[0]<times[3]&&times[2]<times[1]?'time':'none';
}
export function dustEstimate(base,count,multiplier){
 if(!Number.isSafeInteger(base)||base<0||!Number.isSafeInteger(count)||count<0||!Number.isFinite(multiplier)||multiplier<1||multiplier>10)return null;
 const result=Math.floor(base*multiplier)*count;return Number.isSafeInteger(result)?result:null;
}
