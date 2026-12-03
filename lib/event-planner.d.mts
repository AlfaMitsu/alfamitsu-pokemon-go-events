type E={id:string;name:string;start:string;end:string;detail?:string;zone?:string;startTime?:string;endTime?:string};
export function planDay<T extends E>(events:T[],date:string,priorities?:Record<string,number>,saved?:Set<string>,goal?:string):T[];
export function planOverlap(a:E,b:E):'none'|'date'|'time';
export function dustEstimate(base:number,count:number,multiplier:number):number|null;
