#!/usr/bin/env node
import { open,writeFile } from "node:fs/promises";
import { parsePackage,simulate,maxBytes } from "./index.mjs";
import { fileURLToPath } from "node:url";

async function read(file) {
  const handle=await open(file,"r");
  try {
    const stat=await handle.stat();
    if(!stat.isFile()||stat.size>maxBytes)throw Error("Choose a regular file up to 32 KiB.");
    const bytes=Buffer.alloc(maxBytes+1);
    const {bytesRead}=await handle.read(bytes,0,bytes.length,0);
    if(bytesRead!==stat.size)throw Error("File changed. Try again.");
    return parsePackage(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(0,bytesRead)));
  } finally { await handle.close(); }
}

const [command,file,out]=process.argv.slice(2);
try {
  if(command==="build" && file && out){
    // Compile author-owned TypeScript without importing or executing the page.
    const {stripTypeScriptTypes}=await import("node:module");
    const {readFile}=await import("node:fs/promises");
    const code=await readFile(file,"utf8");
    const header=code.split("\n")[0].trim();
    if(!header.startsWith("// @delight "))throw Error("Start with // @delight and a JSON object containing id, name, version and icon.");
    const {id,name,version,icon}=JSON.parse(header.slice(12));
    const source=stripTypeScriptTypes(code.slice(code.indexOf("\n")+1)).trim();
    if(!/^function\s+render\s*\(/.test(source))throw Error("Declare function render(ui, state, event) after any type-only imports.");
    const json=JSON.stringify({api:2,id,name,version,rules:[{event:"page",icon,source}]});
    parsePackage(json);
    await writeFile(out,json,{flag:"wx"});
    console.log("Created "+out);
    process.exitCode=0;
  }else{
  if(!file||!["init","check","simulate"].includes(command))throw Error("Usage: delight-extension init|check|simulate <file.json> or build <source.ts> <file.json>");
  if(command==="init"){
    const sample=await read(fileURLToPath(new URL("./examples/instance-info.json",import.meta.url)));
    await writeFile(file,JSON.stringify(sample,null,2)+"\n",{flag:"wx"});
  }
  const plan=await read(file);
  console.log(plan.id+" "+plan.version+" · API "+plan.api);
  if(command==="simulate")for(const {event,output} of simulate(plan))console.log(event+" → "+output);
  }
} catch(e) { console.error(e.code==="EEXIST"?"File already exists. Choose a new filename.":e.message);process.exitCode=1; }
