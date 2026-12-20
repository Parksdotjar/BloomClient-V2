type Control={id?:string;label:string} & (
  {kind:"text"|"button"} | {kind:"progress";value:number} | {kind:"toggle";value:boolean} |
  {kind:"row"|"input";value:string;action:string} | {kind:"section"|"metric";value:string} |
  {kind:"select";value:string;options:string[]}
);
type Frame={view:Control[];data:string};
function check(condition:unknown):asserts condition{
  if(!condition)throw Error("Invalid page output. Check the UI kit types and control IDs.");
}
function plain(s:unknown,max=160):s is string{
  return typeof s==="string"&&s.length<=max&&!/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(s);
}
const keys:Record<string,string[]>={
  text:[],section:["value"],metric:["value"],button:["id"],progress:["value"],
  row:["id","action","value"],input:["id","value","action"],toggle:["id","value"],select:["id","value","options"]
};
// Guest strings never become markup, styles, property spreads, URLs or host commands.
export function readFrame(raw:string):Frame{
  check(typeof raw==="string"&&raw.length<=32768);
  const frame=JSON.parse(raw);
  check(typeof frame?.data==="string"&&frame.data.length<=8192);
  const state=JSON.parse(frame.data);
  check(state&&typeof state==="object"&&!Array.isArray(state));
  check(Array.isArray(frame.view)&&frame.view.length>0&&frame.view.length<=48);
  const ids=new Set<string>();
  for(const c of frame.view){
    check(c&&typeof c.kind==="string"&&Object.prototype.hasOwnProperty.call(keys,c.kind)&&plain(c.label)&&c.label.trim());
    const extra=keys[c.kind];
    check(Object.keys(c).every(k=>k==="kind"||k==="label"||extra.includes(k)));
    if(extra.includes("id")){
      check(typeof c.id==="string"&&/^[a-zA-Z][a-zA-Z0-9._-]{0,47}$/.test(c.id)&&!ids.has(c.id));
      ids.add(c.id);
    }
    if(c.kind==="row"||c.kind==="input")check(plain(c.action,32)&&c.action.trim());
    if(c.kind==="toggle")check(typeof c.value==="boolean");
    else if(c.kind==="progress")check(Number.isFinite(c.value)&&c.value>=0&&c.value<=100);
    else if(extra.includes("value"))check(plain(c.value,c.kind==="input"?96:180));
    if(c.kind==="select")check(Array.isArray(c.options)&&c.options.length<=12&&c.options.includes(c.value)
      &&c.options.every((x:unknown)=>plain(x,36)&&x.trim())&&new Set(c.options).size===c.options.length);
  }
  return frame;
}
