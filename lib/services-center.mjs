export const discord='https://discord.gg/qFHYUXPgaU';
export function activeOffers(offers,date){return offers.filter(o=>o.approved===true&&o.start<=date&&o.end>=date&&typeof o.name==='string'&&[o.php,o.usd].some(v=>typeof v==='number'&&Number.isFinite(v)&&v>0))}
export function inquiry(service,currency,event){return ['AlfaMitsu Services inquiry','Topic: '+service,'Preferred currency: '+currency,event?'Event: '+event:'','Please confirm availability, current price and terms.'].filter(Boolean).join('\n')}
