import {isDated,isValidDate} from './event-intelligence.mjs';
export function personalizedEvents(events,savedIds,today,{area='all',category='all',status='all',from='',through='',query=''}={}){
 if(!Array.isArray(events)||!isValidDate(today))return [];
 const ids=new Set(savedIds||[]),q=String(query).trim().toLowerCase();
 return events.filter(e=>isDated(e)&&e.end>=today&&(area==='all'||(area==='regional'?Boolean(e.zone):!e.zone))&&(category==='all'||(e.category||'event')===category)&&(status==='all'||(status==='saved'?ids.has(e.id):status==='ongoing'?e.start<=today&&e.end>=today:e.start>today))&&(!from||!isValidDate(from)||e.end>=from)&&(!through||!isValidDate(through)||e.start<=through)&&(!q||[e.name,e.detail,e.zone,...(e.featuredPokemon||[])].filter(Boolean).join(' ').toLowerCase().includes(q))).sort((a,b)=>Number(ids.has(b.id))-Number(ids.has(a.id))||a.start.localeCompare(b.start)||a.name.localeCompare(b.name));
}
export function upcomingReminderCandidates(events,savedIds,today,days=7){
 if(!isValidDate(today))return [];
 const until=new Date(today+'T12:00:00Z');until.setUTCDate(until.getUTCDate()+days);const end=until.toISOString().slice(0,10);
 const ids=new Set(savedIds||[]);
 return (events||[]).filter(e=>ids.has(e.id)&&isDated(e)&&e.start>=today&&e.start<=end).sort((a,b)=>a.start.localeCompare(b.start));
}

// Phase 27: advisory accuracy review; a URL is not proof that its contents were verified.
const hour=/^([01]\d|2[0-3]):[0-5]\d$/;
function sourceKind(value){
 try{
  const u=new URL(value);
  if(u.protocol!=='https:')return 'unsupported';
  if(['pokemongo.com','www.pokemongo.com'].includes(u.hostname)&&/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:news|post|seasons|gotour)\//i.test(u.pathname))return 'official';
  if(['leekduck.com','www.leekduck.com','pokemongohub.net','www.pokemongohub.net'].includes(u.hostname))return 'secondary';
 }catch{}
 return 'unsupported';
}
function identity(e){
 const normalized=String(e.name||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 // Similar schedule placeholders can differ in title; match only exact date + same scope/type.
 let kind=normalized;
 if(/\bcommunity day classic\b/.test(normalized))kind='community day classic';
 else if(/\bcommunity day\b/.test(normalized))kind='community day';
 else if(/\bsuper mega raid day\b/.test(normalized))kind='super mega raid day';
 else if(/\bmax battle day\b/.test(normalized))kind='max battle day';
 else if(/\braid day\b/.test(normalized))kind='raid day';
 return [kind,String(e.region||'').toLowerCase()==='global'?'global':e.zone||'global',e.start,e.end].join('|');
}
export function auditSchedule(events,today){
 if(!isValidDate(today)||!Array.isArray(events))return [];
 const issues=[],ids=new Map(),activeKeys=new Map();
 const add=(e,kind,message)=>issues.push({id:e.id,kind,message});
 for(const e of events){
  if(!e||typeof e.id!=='string')continue;
  if(ids.has(e.id))add(e,'duplicate','Duplicate event ID — owner review required');
  else ids.set(e.id,e);
 }
 for(const e of events){
  if(!e||typeof e.id!=='string')continue;
  if(e.supersededBy){
   const target=ids.get(e.supersededBy);
   if(!target||target===e||target.supersededBy)add(e,'supersession','Supersession must point directly to an existing active record.');
   continue; // Keep historical/duplicate records, but do not review as competing active schedules.
  }
  if(!isDated(e)){add(e,'dates','Missing, invalid or reversed date range');continue}
  if(e.end<today)continue;
  const provenance=sourceKind(e.source);
  if(!e.source)add(e,'source','Missing source link; verify against official announcement.');
  if(e.confirmation==='confirmed'&&provenance!=='official')
   add(e,'confirmation',provenance==='secondary'?'Confirmed listing cites a secondary calendar; check original announcement when available.':'Confirmed listing has no supported official source; owner verification required.');
  if(e.source&&provenance==='unsupported')add(e,'source','Source is not an approved official article or established calendar.');
  if(e.confirmation==='unconfirmed'||(e.confirmation!=='confirmed'&&/\bunconfirmed\b|datamine|\btba\b|unverified/i.test((e.name||'')+' '+(e.detail||''))))add(e,'unconfirmed','Unconfirmed event or detail requires owner review before confirmation.');
  if(e.startTime&&!hour.test(e.startTime))add(e,'hours','Invalid start time');
  if(e.endTime&&!hour.test(e.endTime))add(e,'hours','Invalid end time');
  if(Boolean(e.startTime)!==Boolean(e.endTime))add(e,'hours','Partial hours: verify both times before sending exact reminders.');
  if(e.start===e.end&&hour.test(e.startTime||'')&&hour.test(e.endTime||'')&&e.startTime>=e.endTime)add(e,'hours','Same-day hours are reversed or zero length.');
  if(!e.startTime&&!e.endTime)add(e,'hours','Exact hours are not recorded; do not infer them from dates.');
  if(e.linkedEventId)continue; // Separately ticketed or distinct linked features are not duplicate parent schedules.
  const key=identity(e);
  if(activeKeys.has(key))add(e,'duplicate-schedule','Potential competing calendar entry: '+activeKeys.get(key)+'. Review before merging.');
  else activeKeys.set(key,e.id);
 }
 return issues;
}
