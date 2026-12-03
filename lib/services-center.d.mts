export const discord:string;
export type Offer={name:string;start:string;end:string;approved:boolean;php?:number;usd?:number};
export function activeOffers<T extends Offer>(offers:T[],date:string):T[];
export function inquiry(service:string,currency:string,event:string):string;
