export type EventName = "page" | "session.start" | "session.after" | "session.end" | "instance.summary";
export type PageRule=Readonly<{event:"page";icon:"globe"|"puzzle"|"cube"|"stack"|"star";source:string}>;
export type Rule = PageRule | Readonly<{text:string} & (
  {event:"session.after";minutes:number} |
  {event:Exclude<EventName,"session.after"|"page">;minutes?:never}
)>;
export type Extension = Readonly<{api:1|2;id:string;name:string;version:string;rules:readonly Rule[]}>;
export const fields:Readonly<Record<Exclude<EventName,"page">,readonly string[]>>;
export const maxBytes:number;
export function defineExtension(extension:Extension):Extension;
export function parsePackage(source:string):Extension;
export function formatRule(rule:Rule, values?:Partial<Record<"version"|"loader"|"memoryMB"|"minutes",string|number>>):string;
export function simulate(extension:Extension):{event:EventName;output:string}[];
export type Input={id:string;value:string|boolean};
export interface Node {readonly kind:string}
export interface UI {
  section(title:string,description?:string):Node;
  text(text:string):Node;
  metric(label:string,value:string):Node;
  button(id:string,label:string):Node;
  toggle(id:string,label:string,value:boolean):Node;
  select(id:string,label:string,value:string,options:string[]):Node;
  input(id:string,label:string,value:string,action?:string):Node;
  row(id:string,title:string,detail:string,action:string):Node;
  progress(label:string,value:number):Node;
}
