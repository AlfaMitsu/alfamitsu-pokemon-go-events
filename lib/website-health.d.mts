export function checkWebsite(fetcher?:typeof fetch,origin?:string):Promise<{name:string;path:string;ok:boolean;status:number|null;ms:number}[]>;
export function releaseEntries<T extends {sha:string;commit:{message:string}}>(commits:T[]):T[];
