export function leagueCap(league:string):number|null;
export function checkCP(cp:number,league:string):boolean;
export function leagueSchedule<T extends {name:string;start:string;end:string;category?:string;zone?:string;startTime?:string;endTime?:string}>(events:T[],now:number):(T&{state:string})[];
