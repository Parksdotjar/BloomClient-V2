// The same parser runs in the author tools and in the launcher. Packages are data.
export const maxBytes = 32768;
export const fields = Object.freeze({
  "instance.summary": Object.freeze(["version","loader","memoryMB"]),
  "session.start": Object.freeze([]),
  "session.after": Object.freeze(["minutes"]),
  "session.end": Object.freeze(["minutes"]),
});

function requireValue(ok, message) {
  if (!ok) throw new Error(message);
}

function shape(value, keys, path) {
  requireValue(value && typeof value === "object" && !Array.isArray(value)
    && Object.getPrototypeOf(value) === Object.prototype, path+" must be an object.");
  requireValue(Object.keys(value).every(k=>keys.includes(k)), path+" contains an unsupported field.");
  for (const k of keys) requireValue(Object.hasOwn(value,k), path+" is missing "+k+".");
}

function text(value, path, limit) {
  requireValue(typeof value === "string" && value.length > 0 && value.length <= limit &&
    value.trim() === value && !/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}<>]/u.test(value),
    path+" must contain 1–"+limit+" plain text characters without padding, markup or controls.");
  return value;
}

function checkRule(rule, i) {
  const path="rules["+i+"]";
  if(rule?.event==="page"){
    shape(rule,["event","icon","source"],path);
    requireValue(["globe","cube","stack","star","puzzle"].includes(rule.icon),"Choose a supported sidebar icon.");
    requireValue(typeof rule.source==="string" && rule.source.trim() && rule.source.length<=24000 &&
      !/[\0\u202a-\u202e\u2066-\u2069]/u.test(rule.source),"Expected page source up to 24000 characters.");
    return Object.freeze({event:"page",icon:rule.icon,source:rule.source});
  }
  const timed=rule?.event==="session.after";
  shape(rule,timed?["event","text","minutes"]:["event","text"],path);
  const event=rule.event;
  requireValue(typeof event==="string" && Object.hasOwn(fields,event),path+".event is not supported in API 1.");
  if (timed) requireValue(Number.isInteger(rule.minutes) && rule.minutes>=1 && rule.minutes<=720,
    path+".minutes must be an integer from 1 to 720.");
  const template=text(rule.text,path+".text",80);
  const rest=template.replace(/\{([a-zA-Z]+)\}/g,(_,key)=>{
    requireValue(fields[event].includes(key),path+".text has an unavailable field. Allowed fields: "+(fields[event].join(", ")||"none")+".");
    return "";
  });
  requireValue(!/[{}]/.test(rest),path+".text has a malformed placeholder.");
  return Object.freeze(timed ? {event,minutes:rule.minutes,text:template} : {event,text:template});
}

export function defineExtension(input) {
  shape(input,["api","id","name","version","rules"],"Extension");
  requireValue(input.api===1||input.api===2,"Unsupported extension API. Use API 1 or 2.");
  const id=text(input.id,"id",64);
  requireValue(/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/.test(id),"Use a lowercase ID such as example.timer.");
  const name=text(input.name,"name",36);
  requireValue(/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(name),"Use letters, digits, spaces, dots, hyphens or underscores in name.");
  const version=text(input.version,"version",20);
  requireValue(/^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){2}$/.test(version),"Use a version such as 1.0.0.");
  requireValue(Array.isArray(input.rules) && input.rules.length>=1 && input.rules.length<=4,"Provide one to four rules.");
  const rules=Object.freeze(Array.from(input.rules,checkRule));
  requireValue(new Set(rules.map(r=>r.event)).size===rules.length,"Use a single rule per event.");
  requireValue(input.api===2 ? rules.length===1 && rules[0].event==="page" : rules.every(r=>r.event!=="page"),
    "Use exactly one page for API 2. Use API 1 for notices and summaries.");
  const plan=Object.freeze({api:input.api,id,name,version,rules});
  requireValue(new TextEncoder().encode(JSON.stringify(plan)).length<=(input.api===2?maxBytes:8192),"Package exceeds its API size limit.");
  return plan;
}

export function parsePackage(source) {
  requireValue(typeof source==="string" && source.length<=maxBytes && new TextEncoder().encode(source).length<=maxBytes,
    "Choose a JSON file no larger than 32 KiB.");
  let data;
  try { data=JSON.parse(source); } catch { throw new Error("Invalid JSON. Check quotes, commas and braces."); }
  const result=defineExtension(data);
  if(result.api===1)requireValue(new TextEncoder().encode(source).length<=8192,"API 1 packages must fit in 8 KiB.");
  return result;
}

export function formatRule(rule, values={}) {
  const checked=checkRule(rule,0);
  if(checked.event==="page")return "Interactive page";
  return checked.text.replace(/\{([a-zA-Z]+)\}/g,(_,key)=>{
    const v=values[key];
    return typeof v==="string" || typeof v==="number" ? String(v).slice(0,32) : "—";
  }).slice(0,140);
}

export function simulate(extension) {
  return defineExtension(extension).rules.map(r=>({
    event:r.event, output:r.event==="page"?"Runs only after approval when opened from the sidebar.":formatRule(r,{version:"1.21.1",loader:"Fabric",memoryMB:4096,minutes:r.minutes??45})
  }));
}
