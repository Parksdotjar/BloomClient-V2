import fs from 'node:fs';
// Run from the project root. Review the pinned release diff before packaging.
const games=['1.20.1','1.21','1.21.1','1.21.4','1.21.5','1.21.8','1.21.10','1.21.11','26.1','26.1.2','26.2','26.3','26.4'];
const get=async route=>{const r=await fetch('https://api.modrinth.com/v2/project/'+route,{headers:{'User-Agent':'DelightProductions/DelightClient-preview (delightproductions.org)'}});if(!r.ok)throw Error(route+r.status);return r.json()};
let all={};
const curated=['fabric-api','sodium','lithium','ferrite-core','immediatelyfast','entityculling','placeholder-api','modmenu','cloth-config','dynamic-fps','modernfix','moreculling','krypton'];
for(const name of curated){
 try{
 const project=await get(name);
 const versions=await get(project.id+'/version?loaders=%5B%22fabric%22%5D');
 let list={};
 for(const game of games){
 const matches=versions.filter(v=>v.project_id===project.id&&v.version_type==='release'&&v.status==='listed'&&v.game_versions.includes(game)&&v.loaders.includes('fabric')).sort((a,b)=>b.date_published.localeCompare(a.date_published));
 const v=matches[0];if(!v)continue;
 const f=v.files.find(f=>f.primary&&f.filename.endsWith('.jar'));
 if(!f||f.size>32*1024*1024||!f.url.startsWith('https://cdn.modrinth.com/data/'+project.id+'/versions/'+v.id+'/')||!/^[a-f0-9]{128}$/.test(f.hashes.sha512))continue;
 const previous=matches.slice(1,6).map(old=>old.files.find(f=>f.primary&&f.filename.endsWith('.jar'))?.hashes.sha512).filter(h=>/^[a-f0-9]{128}$/.test(h));
 list[game]={previous,version:v.id,url:f.url,size:f.size,hash:f.hashes.sha512,required:v.dependencies.filter(d=>d.dependency_type==='required'),incompatible:v.dependencies.filter(d=>d.dependency_type==='incompatible')};
 }
 if(project.project_type!=='mod'||project.client_side==='unsupported')throw Error(name);
 const id=({'ferrite-core':'ferritecore','dynamic-fps':'dynamic_fps'})[name]||name;
 const requires=name==='fabric-api'?[]:name==='modmenu'?['fabric-api','placeholder-api']:name==='moreculling'?['fabric-api','cloth-config']:['fabric-api'];
 for(const [game,r] of Object.entries(list)){
   if(r.incompatible.length||r.required.some(d=>d.version_id||!requires.some(dep=>all[dep]?.project===d.project_id)))delete list[game];
   else {delete r.required;delete r.incompatible}
 }
 all[name]={project:project.id,id,requires,versions:list};
 console.log(name,Object.keys(list).length)
 }catch(e){throw e}
}
fs.writeFileSync('backend/mcp/launcher/releases.json',JSON.stringify(all,null,2)+'\n');
