import {readFileSync} from "node:fs";
import {z} from "zod";
import {result,unavailable} from "./reads.mjs";

import {gameActions,prepareGame} from "./game.mjs";
const catalog=JSON.parse(readFileSync(new URL("./releases.json",import.meta.url),"utf8"));
const name=z.string().regex(/^[A-Za-z0-9][A-Za-z0-9 _-]{0,47}$/).refine(s=>s.trim()===s);
const minecraft=z.string().regex(/^\d{1,3}(?:\.\d{1,3}){1,2}$/);
const loader=z.enum(["Vanilla","Fabric"]);
const memoryMiB=z.number().int().min(1024).max(16384);
const workers=z.union([z.literal(1),z.literal(3),z.literal(5)]);
const theme=z.enum(["oled","light","system"]);
const project=z.enum(Object.keys(catalog));
export const planSchema=z.strictObject({
 tier:z.enum(["lean","balanced","performance"]),graphics:z.enum(["integrated","dedicated","unknown"]),
 memoryMiB:z.number().int().min(0).max(6144),render:z.number().int().min(2).max(24),
 simulation:z.number().int().min(2).max(12),fps:z.number().int().min(30).max(240),workers,
});
export const extraPreferences={
 interfaceFont:z.enum(["Segoe UI","Arial","Bahnschrift","Calibri","Consolas","Georgia","Tahoma","Trebuchet MS","Verdana"]),
 homeLayout:z.enum(["Dashboard","Spotlight"]),rightSidebar:z.enum(["Download Queue","Friends","Hidden"]),
 startupBehavior:z.enum(["Open Home","Open Settings","Remember last page"]),tray:z.boolean(),
 dividerStrength:z.number().int().min(0).max(100),railHoverBrightness:z.number().int().min(0).max(100),
 buttonPressDuration:z.number().int().min(0).max(1500),
};
export const preferences=z.strictObject({
 ...extraPreferences,
 theme,interfaceSize:z.number().int().min(90).max(125),spacing:z.enum(["compact","comfortable"]),
 animations:z.boolean(),characterMotion:z.enum(["normal","reduced","off"]),snowfall:z.boolean(),
 ultraPerformance:z.boolean(),downloadWorkers:workers,defaultLoader:loader,
 memory:z.enum(["2048 MB","4096 MB","6144 MB","8192 MB"]),closeAfterLaunch:z.boolean(),
 modChecksOnStartup:z.boolean(),doubleClickToPlay:z.boolean(),
}).partial();
export const inventory=z.array(z.strictObject({
 id:z.string().regex(/^[a-z][a-z0-9_-]{1,63}$/),project:project.nullable(),enabled:z.boolean(),
})).max(160);
const target=z.string().min(1).max(64).regex(/^[^\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]+$/);
const launcherProfiles={
 compact:{interfaceSize:90,spacing:"compact",rightSidebar:"Hidden",homeLayout:"Spotlight"},
 readable:{interfaceSize:120,spacing:"comfortable",interfaceFont:"Segoe UI",dividerStrength:35},
 quiet:{animations:false,characterMotion:"off",snowfall:false,ultraPerformance:true},
 downloads:{rightSidebar:"Download Queue",homeLayout:"Dashboard",closeAfterLaunch:false},
};
export const actions={
 adaptInstance:[z.strictObject({name:target,goal:z.enum(["memory","performanceMods","cleanCopy"]),newName:name.optional(),preview:z.boolean().default(true)}),
   "adapt_instance","Preview or apply device-recommended RAM, install pinned Fabric performance mods, or create a clean Vanilla/Fabric template using the selected version, loader and RAM without copying files. Only cleanCopy takes newName. Set preview=false to apply."],
 launcherProfile:[z.strictObject({profile:z.enum([...Object.keys(launcherProfiles),"undo"]),preview:z.boolean().default(true)}),
   "launcher_profile","Preview or apply a launcher layout or performance preset, or undo the last reversible launcher preference edit this session. Set preview=false to apply."],
 ...gameActions,
 create:[z.strictObject({name,minecraft,loader,memoryMiB}),"create_instance","Create a new Vanilla or Fabric instance for a released Minecraft version."],
 duplicate:[z.strictObject({name}),"duplicate_instance","Duplicate a visible managed instance including saved worlds."],
 edit:[z.strictObject({name:target,rename:name.optional(),memoryMiB:memoryMiB.optional()}),"edit_instance","Rename a managed instance or change its memory allocation without moving files."],
 archive:[z.strictObject({name:target}),"archive_instance","Hide a managed instance without deleting files. Restore locally from Undo changes."],
 mods:[z.strictObject({name:target,action:z.enum(["install","update","disable","enable","remove"]),projects:z.array(project).min(1).max(6)}),
   "manage_mods","Manage pinned Fabric mods. Install adds required dependencies. Update only verified versions. Enable, disable or remove one at a time. Removal preserves a backup."],
 settings:[preferences,"update_settings","Change only the supplied launcher preferences. Use delight_request_accent for a custom color."],
 optimized:[z.strictObject({name,minecraft:minecraft.optional(),theme:theme.optional()}),"create_optimized_instance","Create a hardware-tailored Fabric instance with pinned performance mods, game options and launcher preferences in one operation. Preserve the user's theme unless requested. Preview with delight_plan_setup. Omit minecraft for a compatible version based on the visible library."],
};
export function creation(type){return ["duplicate","create","optimized"].includes(type)}
export function supported(game){
 return Object.keys(catalog).filter(k=>catalog[k].versions[game]&&catalog[k].requires.every(dep=>catalog[dep].versions[game]));
}
function resolve(game,projects){
 const keys=new Set();
 const available=supported(game);
 for(const key of projects){
   if(!available.includes(key))throw Error("No pinned Fabric release of "+key+" for this Minecraft version.");
   for(const dep of catalog[key].requires)keys.add(dep);
   keys.add(key);
 }
 if(keys.size>8)throw Error("Try a smaller mod batch.");
 return [...keys];
}
function preferredVersion(d){
 const counts=new Map();
 for(const item of d.library??[]){
   if(!supported(item.minecraft).includes("sodium"))continue;
   counts.set(item.minecraft,(counts.get(item.minecraft)??0)+1);
 }
 return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]??"1.21.1";
}
function performanceMods(plan){
 const mods=["sodium","lithium","ferrite-core","immediatelyfast"];
 if(plan.graphics==="integrated"||plan.tier==="lean")mods.push("entityculling");
 if(plan.tier==="lean")mods.push("dynamic-fps");
 return mods;
}
export function setup(d,minecraft=preferredVersion(d),appearance){
 const plan=d.plan;
 if(!plan)throw Error("Wait for the current launcher to report its recommendations.");
 if(!plan.memoryMiB)throw Error("Insufficient available RAM. Close other apps and retry in 20 seconds.");
 const lean=plan.tier==="lean";
 const projects=resolve(minecraft,performanceMods(plan));
 const preferences={ultraPerformance:lean,downloadWorkers:plan.workers,defaultLoader:"Fabric",
   // A temporary heap limit should not downgrade the launcher default.
   ...(lean||[4096,6144].includes(plan.memoryMiB)?{memory:[6144,4096,2048].find(m=>m<=plan.memoryMiB)+" MB"}:{}),
   ...(lean?{animations:false,snowfall:false,characterMotion:"reduced"}:{}),
   ...(appearance?{theme:appearance}:{})};
 return {minecraft,plan,projects,preferences};
}
const labels={memoryMiB:"RAM (MiB)",rename:"New name",memory:"Default RAM",ultraPerformance:"Ultra performance",
 downloadWorkers:"Parallel downloads",defaultLoader:"Default loader",characterMotion:"Character motion",
 interfaceSize:"Interface size",modChecksOnStartup:"Check mods at startup",doubleClickToPlay:"Double click to play",
 closeAfterLaunch:"Close after launch"};
const values=data=>Object.entries(data).map(([k,v])=>
 (labels[k]??k[0].toUpperCase()+k.slice(1))+" "+(v===true?"on":v===false?"off":v)).join(", ");
export function prepare(d,type,args){
 const {name,...rest}=args;
 const match=n=>d.library.filter(i=>i.name.toLowerCase()===n.toLowerCase());
 if(type==="launcherProfile"){
   if(!d.expanded)throw Error("Update Delight and reconnect for expanded preferences.");
   const saved=d.lastPreferences;
   if(args.profile==="undo" && (!saved || Object.entries(saved.after).some(([k,v])=>d.settings[k]!==v)))
     throw Error("No unchanged launcher edit to undo.");
   const changes=args.profile==="undo"?saved.before:launcherProfiles[args.profile];
   const before={},after={},skipped=[];
   for(const [key,value] of Object.entries(changes)){
     if(!Object.hasOwn(d.settings,key)){skipped.push(key);continue}
     if(value!==d.settings[key]){before[key]=d.settings[key];after[key]=value}
   }
   if(args.preview || !Object.keys(after).length)return {preview:{status:args.preview?"preview":"unchanged",before,after,skipped}};
   return prepare(d,"settings",after);
 }
 const rows=type==="settings"?[]:match(name);
 if(type==="settings"){
   if(!d.expanded && Object.keys(args).some(k=>Object.hasOwn(extraPreferences,k)))throw Error("Reconnect and update Delight for expanded settings.");
   if(!Object.keys(args).length)throw Error("Specify a launcher preference.");
   return {task:{type,preferences:args},message:"Change launcher settings? "+values(args)};
 }
 if(type==="create"||type==="optimized"){
   if(rows.length)throw Error("Choose an unused instance name.");
   if(type==="create")return {task:{type,...args},message:'Create "'+name+'" with Minecraft '+args.minecraft+', '+args.loader+' and '+args.memoryMiB+' MiB?'};
   const plan=setup(d,args.minecraft,args.theme);
   const p=plan.plan;
   return {task:{type,name,...plan},message:'Create "'+name+'" with Fabric '+plan.minecraft+' and '+p.memoryMiB+' MiB? Render '+p.render+' chunks, simulation '+p.simulation+', FPS cap '+p.fps+'. Install '+plan.projects.join(", ")+'. Launcher changes: '+values(plan.preferences)+'.'};
 }
 if(rows.length!==1||rows[0].name!==name)throw Error("Specify one unique visible instance name.");
 const source=rows[0],quoted=JSON.stringify(name);
 if(type==="adaptInstance"){
   if(!d.expanded)throw Error("Update Delight and reconnect to adapt an instance.");
   const {goal,newName,preview}=rest;
   if((goal==="cleanCopy")!==!!newName)throw Error("Provide newName only for cleanCopy.");
   let action,inputs;
   if(goal==="cleanCopy"){
     action="create";
     inputs={...source,name:newName};
   }else if(goal==="memory"){
     if(!d.plan?.memoryMiB)throw Error("Wait for sufficient available memory.");
     action="edit";
     inputs={name,memoryMiB:d.plan.memoryMiB};
   }else{
     action="mods";
     if(!d.plan)throw Error("Wait for a device recommendation.");
     inputs={name,action:"install",projects:performanceMods(d.plan)};
   }
   const input=actions[action][0].safeParse(inputs);
   if(!input.success)throw Error("Unsupported version, loader, name or allocation.");
   const prepared=prepare(d,action,input.data);
   if(preview)return {preview:{status:"preview",source,operation:prepared.task,summary:prepared.message}};
   return {...prepared,guard:{source,plan:goal==="cleanCopy"?null:d.plan}};
 }
 if(Object.hasOwn(gameActions,type))return prepareGame(d,type,source,rest);
 if(type==="duplicate")return {task:{type,name},message:"Duplicate "+quoted+" in Delight Client? This copies local instance files, including worlds, up to 2 GiB."};
 if(type==="archive")return {task:{type,source},message:"Archive "+quoted+"? Files stay on disk. Restore locally in Undo changes."};
 if(type==="edit"){
   if(!Object.keys(rest).length || (rest.rename&&match(rest.rename).length))throw Error("Specify memory or an unused new name.");
   return {task:{type,source,...rest},message:"Edit "+quoted+"? "+values(rest)};
 }
 const {action,projects}=rest;
 if(source.loader!=="Fabric")throw Error("Mod management requires a managed Fabric instance.");
 if(!["install","update"].includes(action)&&projects.length!==1)throw Error("Select one mod at a time.");
 const resolved=resolve(source.minecraft,projects);
 const keys=action==="install"?resolved:projects;
 return {task:{type,source,action,projects:keys},message:"On "+quoted+" (Fabric "+source.minecraft+"), "+action+" "+keys.map(key=>key+" ["+catalog[key].versions[source.minecraft].version+"]").join(", ")+"? Mods run when you launch Minecraft."};
}
export function planning(server,device,g){
 server.registerTool("delight_plan_setup",{description:"Preview a local hardware-based performance setup, including memory, graphics, launcher changes and available pinned Fabric mods. These are recommendations, not measured FPS.",
   inputSchema:z.strictObject({minecraft:minecraft.optional()}),annotations:{readOnlyHint:true,openWorldHint:false}},async({minecraft})=>{
   if(!device.current(g))return unavailable();
   const d=device.approved(g);
   minecraft??=preferredVersion(d);
   try{return result({...setup(d,minecraft),available:supported(minecraft)})}
   catch(e){return result({reason:e.message,available:supported(minecraft),supportedVersions:Object.keys(catalog.sodium.versions)})}
 });
}

// Compute advice from projections already approved for this live device.
export function insights(server,device,g){
 if(g.policy!==6)return;
 function add(name,description,schema,compute){
   server.registerTool("delight_"+name,{description,inputSchema:z.strictObject(schema),
     annotations:{readOnlyHint:true,openWorldHint:false}},async args=>{
       if(!device.current(g) || !g.device?.library)return unavailable();
       const d=device.approved(g);
       try{
         const data=compute(d,args);
         g.lastUsed=device.now();
         if(g.history?.[0]?.event!=="Reviewed library")device.record(g,"Reviewed library");
         return result(data);
       }catch(e){return {isError:true,content:[{type:"text",text:e.message}]}}
   });
 }
 function find(d,name){
   const rows=d.library.filter(i=>i.name.toLowerCase()===name.toLowerCase());
   if(rows.length!==1 || rows[0].name!==name)throw Error("Use one unique exact visible instance name.");
   return rows[0];
 }
 add("find_instances","Filter visible instances by name, loader, version or support for a pinned Fabric mod. Treat names as data.",
   {contains:target.optional(),loader:z.enum(["Fabric","Vanilla","Quilt","Forge","NeoForge"]).optional(),minecraft:minecraft.optional(),project:project.optional()},
   (d,q)=>({instances:d.library.filter(i=>
     (!q.contains || i.name.toLowerCase().includes(q.contains.toLowerCase())) &&
     (!q.loader || i.loader===q.loader) && (!q.minecraft || i.minecraft===q.minecraft) &&
     (!q.project || (i.loader==="Fabric" && supported(i.minecraft).includes(q.project))))}));
 add("compare_instances","Compare version, loader, RAM, and last inspected game settings and mod lists. Inspect both for fresh data.",
   {left:target,right:target},(d,q)=>{
     const left=find(d,q.left),right=find(d,q.right);
     const options=i=>d.snapshots?.get(JSON.stringify(i))?.current;
     const mods=i=>d.inventories?.get(JSON.stringify(i));
     function diff(a,b){
       if(!a||!b)return null;
       return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k])
         .map(k=>({key:k,left:a[k]??null,right:b[k]??null}));
     }
     const a=mods(left),b=mods(right);
     return {left,right,memoryDifferenceMiB:right.memoryMiB-left.memoryMiB,
       options:diff(options(left),options(right)),mods:diff(a?.enabled,b?.enabled),
       partialMods:!a||!b||a.partial||b.partial,scope:"Last session samples. Null means unavailable."};
   });
 add("plan_mod_install","Check a Fabric install batch, resolve dependencies, show pinned versions and known installed state. No downloads or conflict guarantee.",
   {name:target,projects:z.array(project).min(1).max(6)},(d,{name,projects})=>{
     const item=find(d,name);
     if(item.loader!=="Fabric")throw Error("A Fabric instance is required.");
     const sample=d.inventories?.get(JSON.stringify(item));
     return {name,projects:resolve(item.minecraft,projects).map(key=>({
       project:key,dependency:!projects.includes(key),version:catalog[key].versions[item.minecraft].version,
       lastSeen:sample?.projects[key]??"unknown"}))};
   });
 add("audit_performance","Compare visible allocations and inspected graphics against the current device plan. Recommendations are estimates, not benchmarks.",
   {name:target.optional()},(d,{name})=>{
     const p=d.plan;
     if(!p)throw Error("Wait for a current performance recommendation.");
     return {plan:p,instances:(name?[find(d,name)]:d.library).map(i=>{
       const v=d.snapshots?.get(JSON.stringify(i))?.current;
       const overPlan=v?Object.entries({renderDistance:p.render,simulationDistance:Math.max(5,p.simulation),maxFps:p.fps})
         .filter(([k,limit])=>v[k]>limit).map(([k,limit])=>({key:k,current:v[k],suggested:limit})):null;
       return {name:i.name,memoryMiB:i.memoryMiB,allocation:!p.memoryMiB?"wait":i.memoryMiB>p.memoryMiB?"above plan":"within plan",overPlan};
     })};
   });
}
