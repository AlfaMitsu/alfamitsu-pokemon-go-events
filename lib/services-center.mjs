export const discord='https://discord.gg/qFHYUXPgaU';
import {isValidDate} from './event-intelligence.mjs';
const validPrice=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
export function activeOffers(offers,date){if(!isValidDate(date)||!Array.isArray(offers))return [];return offers.filter(o=>o&&o.approved===true&&isValidDate(o.start)&&isValidDate(o.end)&&o.start<=date&&o.end>=date&&typeof o.name==='string'&&o.name.trim()&&[o.php,o.usd].some(validPrice)).map(o=>({...o,php:validPrice(o.php)?o.php:undefined,usd:validPrice(o.usd)?o.usd:undefined}))}
export function inquiry(service,currency,event){return ['AlfaMitsu Services inquiry','Topic: '+service,'Preferred currency: '+currency,event?'Event: '+event:'','Please confirm availability, current price and terms.'].filter(Boolean).join('\n')}
