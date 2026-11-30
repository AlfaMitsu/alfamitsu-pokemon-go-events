import {eventInstant} from './global-events.mjs';
export function leagueCap(league){return ({great:1500,ultra:2500,master:Infinity})[league]??null}
export function checkCP(cp,league){const cap=leagueCap(league);return cap!==null&&Number.isInteger(cp)&&cp>=10&&cp<=cap}
export function leagueSchedule(events,now){
 return events.filter(e=>e.category==='pvp'||/\bGO Battle League\b/i.test(e.name)).map(e=>{
 const start=eventInstant(e.start,e.startTime,e.zone),end=eventInstant(e.end,e.endTime,e.zone);
 const state=start===null||end===null||end<start?'Time unconfirmed':now<start?'Upcoming':now<end?'Ongoing':'Completed';
 return {...e,state};
 }).sort((a,b)=>({Ongoing:0,Upcoming:1,'Time unconfirmed':2,Completed:3}[a.state]-{Ongoing:0,Upcoming:1,'Time unconfirmed':2,Completed:3}[b.state])||a.start.localeCompare(b.start));
}
