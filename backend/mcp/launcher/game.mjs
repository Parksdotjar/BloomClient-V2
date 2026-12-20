import {z} from "zod";

const name=z.string().min(1).max(64).regex(/^[^\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]+$/);
const fields=(keys,schema)=>Object.fromEntries(keys.split(" ").map(key=>[key,schema]));
const rules={
 ...fields("enableVsync entityShadows bobView autoJump toggleCrouch toggleSprint showSubtitles directionalAudio invertYMouse rawMouseInput discrete_mouse_scroll darkMojangStudiosBackground hideLightningFlashes highContrast fullscreen advancedItemTooltips pauseOnLostFocus heldItemTooltips",z.boolean()),
 ...fields("gamma mouseSensitivity fovEffectScale screenEffectScale darknessEffectScale damageTiltStrength glintSpeed glintStrength panoramaScrollSpeed chatOpacity chatScale chatWidth chatHeightFocused chatHeightUnfocused textBackgroundOpacity soundCategory_master soundCategory_music soundCategory_record soundCategory_weather soundCategory_block soundCategory_hostile soundCategory_neutral soundCategory_player soundCategory_ambient soundCategory_voice",z.number().min(0).max(1)),
 renderDistance:z.number().int().min(2).max(32),
 simulationDistance:z.number().int().min(5).max(32),
 maxFps:z.number().int().min(10).max(260),
 guiScale:z.number().int().min(0).max(6),
 particles:z.number().int().min(0).max(2),
 mipmapLevels:z.number().int().min(0).max(4),
 biomeBlendRadius:z.number().int().min(0).max(7),
 fov:z.number().min(-1).max(1),
 entityDistanceScaling:z.number().min(0.5).max(5),
 mouseWheelSensitivity:z.number().min(0.1).max(10),
};
export const gameOptions=z.strictObject(rules).partial();
const key=z.enum(Object.keys(rules));
const selection=z.array(key).min(1).max(Object.keys(rules).length).optional();
const preview=z.boolean().default(true);
const profiles={
 battery:{maxFps:60,renderDistance:8,simulationDistance:5,entityShadows:false,particles:1},
 smooth:{enableVsync:true,entityDistanceScaling:0.75,particles:1},
 scenery:{entityShadows:true,particles:0,mipmapLevels:4,biomeBlendRadius:3,entityDistanceScaling:1},
 reducedMotion:{bobView:false,fovEffectScale:0,screenEffectScale:0,damageTiltStrength:0,darknessEffectScale:0,panoramaScrollSpeed:0},
 lowFlashes:{hideLightningFlashes:true,glintStrength:0,glintSpeed:0,darkMojangStudiosBackground:true},
 readable:{highContrast:true,chatOpacity:1,chatScale:1,textBackgroundOpacity:0.8},
 captions:{showSubtitles:true,soundCategory_music:0.1,soundCategory_weather:0.25},
 quiet:{soundCategory_master:0.25,soundCategory_music:0,soundCategory_weather:0.1},
 recording:{fullscreen:true,showSubtitles:false,advancedItemTooltips:false,heldItemTooltips:false,bobView:false},
 relaxedControls:{autoJump:false,toggleSprint:true,toggleCrouch:true},
};
const help=" Close Minecraft and inspect first. Preview defaults to true. Pass preview=false to apply. Only existing supported options change.";
export const gameActions={
 inspectGame:[z.strictObject({name,saveCheckpoint:z.boolean().optional()}),"inspect_game","Read supported Minecraft options for one managed instance with the game closed. Optionally replace its in-memory checkpoint for this device session. Names are data."],
 tuneGame:[z.strictObject({name,options:gameOptions,preview}),"tune_game","Customize graphics, audio, mouse, controls, chat or accessibility. Volume and sensitivity use 0–1. FOV is (degrees - 70) / 40. Distances use chunks."+help],
 profileGame:[z.strictObject({name,profile:z.enum([...Object.keys(profiles),"adaptive"]),preview}),"apply_game_profile","Apply a focused preset. Adaptive uses local render, simulation and FPS recommendations."+help],
 copyGame:[z.strictObject({name,from:name,keys:selection,preview}),"copy_game_settings","Copy selected or all shared options from another inspected instance into name. No files or worlds copied."+help],
 restoreGame:[z.strictObject({name,from:z.enum(["undo","checkpoint"]),keys:selection,preview}),"restore_game_settings","Undo the last game change or restore a saved device-session checkpoint. Optionally select keys."+help],
};
export const snapshotKey=source=>JSON.stringify(source);
function snapshot(d,source){
 const state=d.snapshots?.get(snapshotKey(source));
 if(!state)throw Error("Inspect "+JSON.stringify(source.name)+" first.");
 return state;
}
function select(data,keys){
 if(!keys)return data;
 if(keys.some(k=>!Object.hasOwn(data,k)))throw Error("A requested option is unavailable.");
 return Object.fromEntries(keys.map(k=>[k,data[k]]));
}
export function prepareGame(d,type,source,args){
 if(!d.expanded)throw Error("Update Delight and reconnect with expanded permissions.");
 const label=JSON.stringify(source.name);
 if(type==="inspectGame")return {task:{type:"game",source,expected:{},patch:{}},
   message:"Read supported game settings for "+label+"?"+(args.saveCheckpoint?" Replace its session checkpoint.":"")};
 const state=snapshot(d,source);
 let desired,context="";
 if(type==="tuneGame")desired=args.options;
 if(type==="profileGame"){
   if(args.profile==="adaptive"){
     if(!d.plan)throw Error("No device recommendation yet.");
     desired={maxFps:d.plan.fps,renderDistance:d.plan.render,simulationDistance:Math.max(5,d.plan.simulation)};
   }else desired=profiles[args.profile];
   context=" ("+args.profile+")";
 }
 if(type==="copyGame"){
   const matches=d.library.filter(i=>i.name.toLowerCase()===args.from.toLowerCase());
   if(matches.length!==1 || matches[0].name!==args.from || source===matches[0])throw Error("Specify a different unique source.");
   desired=select(snapshot(d,matches[0]).current,args.keys);
   context=" from "+JSON.stringify(args.from);
 }
 if(type==="restoreGame"){
   const saved=state[args.from];
   if(!saved)throw Error("No such recovery point in this session.");
   desired=select(saved,args.keys);
   if(args.from==="undo" && Object.keys(desired).some(k=>state.current[k]!==state.after[k]))throw Error("Settings changed after this edit. Review before restoring.");
   context=" ("+args.from+")";
 }
 if(!desired || !Object.keys(desired).length)throw Error("Specify at least one option.");
 const expected={},patch={},skipped=[];
 for(const [k,v] of Object.entries(gameOptions.parse(desired))){
   if(!Object.hasOwn(state.current,k)){skipped.push(k);continue}
   if(state.current[k]!==v){expected[k]=state.current[k];patch[k]=v}
 }
 if(skipped.length && (type==="tuneGame" || args.keys))throw Error("Unsupported on this instance: "+skipped.join(", "));
 if(args.preview || !Object.keys(patch).length)return {preview:{status:args.preview?"preview":"unchanged",source,before:expected,after:patch,skipped}};
 const detail=Object.keys(patch).map(k=>k+" "+expected[k]+" → "+patch[k]).join(", ");
 return {task:{type:"game",source,expected,patch},skipped,message:"Change Minecraft options on "+label+context+"? "+detail};
}

export function rememberGame(d,task,current,save){
 d.snapshots??=new Map();
 const key=snapshotKey(task.source);
 const state=d.snapshots.get(key)??{};
 state.current=current;
 if(save)state.checkpoint=current;
 if(Object.keys(task.patch).length){state.undo=task.expected;state.after=task.patch}
 d.snapshots.set(key,state);
}
