import type {Extension,EventName,Rule} from "./index.mjs";
export type Installation=Readonly<{plan:Extension;data?:string;enabled:boolean;grants:readonly EventName[]}>;
export type Library=readonly Installation[];
export const capacity:8;
export function validateLibrary(value:unknown):Library;
export function activeRules(value:Library,event:EventName):{id:string;name:string;rule:Rule}[];
export function sessionClock():(library:Library,running:boolean,now:number)=>{notices:string[];next:number|null};
