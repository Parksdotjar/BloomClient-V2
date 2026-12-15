import {dropFor, travel, type Flight} from "./orefall-descent";
import { useLayoutEffect, useRef } from "react";

export const ores = ["Coal","Iron","Gold","Emerald","Diamond"];
export const ink = ["#bfc4d3","#f4c8ab","#ffda52","#62ef93","#65f6fc"];
const gems = ["coal","iron_ingot","gold_ingot","emerald","diamond"];

export function Ore({tier,size=32}:{tier:number;size?:number}) {
  return <img className="of-ore" alt="" width={size} height={size} draggable={false} src={"/orefall/"+gems[tier]+".png"}/>;
}

const letters: Record<string,string[]> = {
  O:["0111110","1100011","1100011","1100011","1100011","1100011","0111110"],
  R:["1111110","1100011","1100011","1111110","1111000","1101100","1100111"],
  E:["111111","110000","110000","111110","110000","110000","111111"],
  F:["111111","110000","110000","111110","110000","110000","110000"],
  A:["0011100","0110110","1100011","1100011","1111111","1100011","1100011"],
  L:["110000","110000","110000","110000","110000","110000","111111"],
};
export function OrefallLogo() {
  const ref=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const c=ref.current!.getContext("2d")!;
    const pixels:number[][]=[];
    let dx=6;
    for(const char of "OREFALL") {
      letters[char].forEach((line,y)=>[...line].forEach((b,x)=>{ if(b==="1") pixels.push([dx+4*x,6+4*y]); }));
      dx+=letters[char][0].length*4+6;
    }
    for(const [x,y] of pixels) { c.fillStyle="#100e1a"; c.fillRect(x-3,y-3,10,19); }
    for(const [x,y] of pixels) { c.fillStyle=x%3?"#75432e":"#563130"; c.fillRect(x,y+3,4,10); }
    for(const [x,y] of pixels) {
      const top=!pixels.some(([a,b])=>a===x&&b===y-4);
      const bottom=!pixels.some(([a,b])=>a===x&&b===y+4);
      c.fillStyle=["#fff4c4","#ffedb9","#ffdd92","#ffc964","#ffb449","#f09236","#e97828"][(y-6)/4];
      c.fillRect(x,y,4,4);
      if(top){c.fillStyle="#fffddd";c.fillRect(x,y,4,2);}
      if(bottom){c.fillStyle="#ca6327";c.fillRect(x,y+3,4,1);}
      if((x+y)%13===0){c.fillStyle="#ffffff77";c.fillRect(x+1,y+2,2,1);}
    }
  },[]);
  return <canvas role="img" aria-label="Orefall" width="228" height="47" className="of-logo" ref={ref}/>;
}

const stops = [
  ["Forest"],
  ["Cherry Grove","Snowy Taiga","Mushroom Fields"],
  ["Badlands","Lush Caves"],
  ["Crimson Forest","Nether Wastes"],
  ["Warped Forest","Basalt Deltas","Soul Sand Valley"],
  ["End Highlands","Small End Islands"],
  ["End Barrens","End City"],
  ["Dragon Roost"],
];
export function biome(completed:number,route:number){
  const choices=stops[completed];
  return choices[(route >>> (completed*3))%choices.length];
}
const worlds = ["Overworld", "Nether", "The End"] as const;
export function dimension(completed:number) {
  return completed<3 ? 0 : completed<5 ? 1 : 2;
}
export function dimensionName(completed:number) { return worlds[dimension(completed)]; }

const blocks = [

  "cherry_log","cherry_leaves","spruce_log","spruce_leaves","packed_ice","red_sand",
  "red_sandstone","terracotta","orange_terracotta","yellow_terracotta","white_terracotta","cactus_side",
  "dead_bush","moss_block","spore_blossom","cave_vines_plant_lit","clay","soul_sand",
  "soul_soil","soul_fire_0","bone_block_side","blue_ice","smooth_basalt","twisting_vines",
  "twisting_vines_plant","magenta_stained_glass","dragon_egg","oak_planks","iron_chain","lantern",
  "soul_lantern","red_mushroom_block","mushroom_stem","mycelium_side",
  "snow","grass_block_side","grass_block_side_overlay","dirt","oak_log","oak_leaves","birch_log","short_grass",
  "poppy","dandelion","cornflower","stone","coal_ore","copper_ore","iron_ore","diamond_ore","deepslate",
  "deepslate_diamond_ore","deepslate_gold_ore","deepslate_emerald_ore","deepslate_redstone_ore","tuff",
  "amethyst_block","mossy_cobblestone","cobblestone","water_still","sand","netherrack","nether_gold_ore",
  "nether_quartz_ore","nether_bricks","basalt_side","blackstone","magma","lava_still","glowstone","shroomlight",
  "crimson_stem","crimson_nylium_side","crimson_fungus","crimson_roots","nether_wart_block","weeping_vines",
  "weeping_vines_plant","warped_fungus","warped_roots","warped_stem","warped_nylium_side","warped_wart_block",
  "end_stone","end_stone_bricks","chorus_plant","chorus_flower","obsidian","crying_obsidian","purpur_block",
  "purpur_pillar_side","end_rod","bedrock",
] as const;
type Block = typeof blocks[number];
type Tiles = Map<Block,HTMLCanvasElement>;
const tint:Partial<Record<Block,string>>={
  spruce_leaves:"#467257", oak_leaves:"#77ae43", grass_block_side_overlay:"#88ce4e",short_grass:"#80c446",water_still:"#4d9bf7"
};
let loading:Promise<Tiles>|undefined;
function textures(){
  return loading??=Promise.all(blocks.map(async name=>{
    const img=new Image();
    img.src="/orefall/"+name+".png";
    await img.decode();
    // Animated textures are vertical strips. Bake a single tile and its biome color once.
    const tile=document.createElement("canvas");
    tile.width=tile.height=16;
    const c=tile.getContext("2d")!;
    c.drawImage(img,0,0,16,16,0,0,16,16);
    const color=tint[name];
    if(color){
      c.globalCompositeOperation="multiply";
      c.fillStyle=color;c.fillRect(0,0,16,16);
      c.globalCompositeOperation="destination-in";
      c.drawImage(img,0,0,16,16,0,0,16,16);
    }
    return [name,tile] as const;
  })).then(entries=>new Map(entries));
}

function paint(c:CanvasRenderingContext2D,tiles:Tiles,route:number,completed:number,distance:number,flight?:Flight) {
  c.imageSmoothingEnabled=false;
  let seed=128;
  function rand(max:number){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*max);
  }
  function box(x:number,y:number,w:number,h:number,color:string){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function block(name:Block,x:number,y:number,size=16,shade?:string){
    c.drawImage(tiles.get(name)!,x,y,size,size);
    if(name==="grass_block_side")c.drawImage(tiles.get("grass_block_side_overlay")!,x,y,size,size);
    if(shade)box(x,y,size,size,shade);
  }
  function wall(name:Block,x:number,y:number,w:number,h:number,s=16,shade?:string){
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)block(name,x+i*s,y+j*s,s,shade);
  }
  function tree(x:number,y:number,s:number,birch=false){
    const h=birch?6:5;
    wall(birch?"birch_log":"oak_log",x,y-h*s,1,h,s);
    for(let j=0;j<4;j++){
      const w=j<2?1:2;
      for(let i=-w;i<=w;i++){
        if(j===0 && i===-1 && rand(2))continue;
        block("oak_leaves",x+i*s,y+(j-h-1)*s,s);
      }
    }
  }
  function surface(){
    box(0,0,480,190,"#6fa9e9");
    box(0,64,480,112,"#86bdf0");
    box(0,104,480,70,"#add7f6");
    box(357,43,33,33,"#fffac7");box(362,48,23,23,"#fffef2");
    for(const [x,y,w] of [[-8,65,73],[51,34,107],[190,74,50],[284,18,80],[406,56,101],[297,87,36]]){
      box(x,y,w,8,"#ecf8ff");box(x+12,y-5,Math.floor(w*.48),6,"#ecf8ff");
      box(x+5,y+8,w-5,3,"#bbd9ed");
    }
    // Distant mountain shelves, then two overlapping bands of forest.
    for(let x=0;x<480;x+=8){
      const y=104+8*Math.floor(3*Math.sin(x/34)+2*Math.sin(x/16)+rand(2));
      box(x,y,8,176-y,"#7299b7");
      if(y<=88)block("snow",x,y,8);
    }
    for(let j=0;j<2;j++){
      const s=4+j*2;
      for(let x=0;x<480;x+=s){
        const y=137+j*26+s*Math.floor(2*Math.sin(x/40+j)+rand(2));
        block("grass_block_side",x,y,s);
        box(x,y+s,s,202-y,"#447352");
        if(rand(4)===0)tree(x,y,s,rand(3)===0);
      }
      box(0,85,480,125,j?"#b8e7fb30":"#afe1ff68");
    }
    wall("water_still",0,192,30,15);
    box(0,192,480,240,"#3078ba50");
    for(let i=0;i<76;i++)box(rand(480),194+rand(193),3+rand(18),1,"#dffaff8c");
    // Cutaway riverbanks. Each side narrows down into exposed stone and ore.
    for(let side=0;side<2;side++){
      c.save();
      if(side){c.translate(480,0);c.scale(-1,1);}
      for(let i=0;i<12;i++){
        const x=i*16,y=144+Math.floor(i/3)*16+side*16;
        block(i===11?"sand":"grass_block_side",x,y);
        if(i<11)block(i===5||i===8?(side?"poppy":"dandelion"):i===3?"cornflower":"short_grass",x,y-16);
        for(let j=1;y+j*16<432;j++){
          if(i>=10 && j>1 || i>=9 && j>3 || i>=7 && j>5 || i>=5 && j>8)break;
          const ores:Block[]=j>11?["deepslate_gold_ore","deepslate_redstone_ore","deepslate_diamond_ore","deepslate_emerald_ore"]:["coal_ore","iron_ore","copper_ore","diamond_ore"];
          const rock:Block=j<3?"dirt":rand(7)===0?ores[rand(4)]:j>11?"deepslate":rand(6)===0?"tuff":"stone";
          block(rock,x,y+j*16,16,j>4?"#09274156":"#11283924");
        }
      }
      tree(16,144+side*16,16,!!side);
      tree(112,176+side*16,10,!side);
      for(let i=0;i<4;i++)block(i===3?"amethyst_block":"mossy_cobblestone",48+i*16,320+i*16);
      wall("cobblestone",0,416,30,1);
      c.restore();
    }
  }
  function nether(){
    box(0,0,480,432,"#872522");
    box(0,119,480,148,"#b5371c");
    box(0,195,480,76,"#d9561b");
    for(let x=0;x<480;x+=8){
      const y=136+rand(9)*8;
      wall("basalt_side",x,y,1,17,8,"#841d1799");
      wall("netherrack",x,0,1,rand(6)+4,8,"#4c101c73");
    }
    for(const x of [59,159,351,429]){
      const y=44+rand(35);
      wall("lava_still",x,y,1,24,8,"#ff61154d");
    }
    // An elevated fortress with repeating piers and battlements.
    wall("nether_bricks",0,158,60,2,8);
    for(let x=0;x<480;x+=48){
      wall("nether_bricks",x,174,2,14,8);
      wall("nether_bricks",x-8,174,4,1,8);
      wall("nether_bricks",x,150,1,1,8);
      block("nether_bricks",x+24,150,8);
    }
    for(const x of [83,309]){
      wall("nether_bricks",x,118,6,5,8);
      wall("nether_bricks",x-8,110,8,1,8);
      for(let i=0;i<4;i++)block("nether_bricks",x-8+16*i,102,8);
      block("glowstone",x+8,126,8);block("glowstone",x+32,126,8);
    }
    box(0,80,480,185,"#bd351d44");
    wall("lava_still",0,256,30,11);
    box(0,256,480,176,"#de380d66");
    for(let j=0;j<88;j++)box(rand(480),257+rand(156),2+rand(20),2,"#ffca386c");
    for(let side=0;side<2;side++){
      c.save();
      if(side){c.translate(480,0);c.scale(-1,1);}
      for(let i=0;i<10;i++){
        const x=i*16,y=208+Math.floor(i/3)*16+side*16;
        block(side?"warped_nylium_side":"crimson_nylium_side",x,y);
        for(let j=1;j<14-i;j++){
          const tile:Block=j>7?"blackstone":rand(6)?"netherrack":rand(2)?"nether_quartz_ore":"nether_gold_ore";
          block(tile,x,y+j*16,16,"#27031046");
        }
        if(i>5)block(side?i%2?"warped_fungus":"warped_roots":i%2?"crimson_fungus":"crimson_roots",x,y-16);
      }
      const top=96+side*16;
      wall(side?"warped_stem":"crimson_stem",32,top,1,7);
      const cap=side?"warped_wart_block":"nether_wart_block";
      wall(cap,0,top-16,5,2);
      wall(cap,16,top-32,3,1);
      block("shroomlight",48,top);
      block(cap,0,top+16);block(cap,64,top+16);
      if(!side){wall("weeping_vines_plant",64,top+32,1,2);block("weeping_vines",64,top+64);}
      for(let i=0;i<15;i++)wall("blackstone",i*16,0,1,1+rand(2));
      for(let j=0;j<3;j++)block("glowstone",94+16*j,21+rand(2)*16);
      wall("lava_still",16,224+side*16,1,10);
      for(let j=0;j<8;j++)block("magma",j*16,384+rand(2)*16);
      c.restore();
    }
    wall("bedrock",0,416,30,1);
  }
  function uplands(kind:string){
    const snow=kind==="Snowy Taiga", bad=kind==="Badlands", mushroom=kind==="Mushroom Fields";
    const sky=snow?"#9fbcd8":bad?"#f8b270":mushroom?"#a7b9e3":"#96c6f1";
    box(0,0,480,300,sky);
    box(358,42,32,32,bad?"#fff1a9":"#fff7de");
    for(let i=0;i<9;i++)box(rand(480),12+rand(76),24+rand(86),8,"#fffdf990");
    const bands:Block[]=["orange_terracotta","red_sandstone","terracotta","white_terracotta","yellow_terracotta","red_sandstone"];
    function grove(x:number,y:number,s:number){
      if(bad){
        wall("cactus_side",x,y-s*3,1,3,s);
      }else if(mushroom){
        wall("mushroom_stem",x,y-s*5,1,5,s);
        wall("red_mushroom_block",x-2*s,y-s*5,5,2,s);
        wall("red_mushroom_block",x-s,y-s*6,3,1,s);
      }else if(snow){
        wall("spruce_log",x,y-s*7,1,7,s);
        for(let j=0;j<6;j++){
          const w=Math.floor(j/2);
          wall("spruce_leaves",x-w*s,y+(j-8)*s,w*2+1,1,s);
          for(let i=-w;i<=w;i++)if(j===0||j%2===0&&Math.abs(i)===w)block("snow",x+i*s,y+(j-8)*s,s);
        }
      }else{
        wall("cherry_log",x,y-s*5,1,5,s);
        for(const dir of [-1,1]){
          wall("cherry_log",x+dir*s,y-s*4,1,2,s);
          wall("cherry_leaves",x+(dir*2-2)*s,y-s*6,5,2,s);
          wall("cherry_leaves",x+(dir*2-1)*s,y-s*7,3,1,s);
          block("cherry_leaves",x+dir*s*3,y-4*s,s);
        }
        for(let n=0;n<30;n++)box(x+rand(7*s)-3*s,y-rand(4*s),2,2,"#ffd0e5");
      }
    }
    for(let layer=0;layer<2;layer++){
      const s=layer?8:4;
      for(let x=0;x<480;x+=s){
        const y=s*Math.floor((106+layer*56+24*Math.sin(x/60+layer)+16*Math.sin(x/24))/s);
        box(x,y,s,230-y,bad?"#b96140":snow?"#7691b0":"#638657");
        if(bad)for(let j=0;j<7;j++)block(bands[(y/s+j)%6],x,y+j*s,s);
        else if(rand(6)===0)grove(x,y,s);
      }
      box(0,28,480,206,layer?"#ffdfc136":"#f2f2fe70");
    }
    wall(snow?"blue_ice":bad?"red_sand":"water_still",0,208,30,6);
    for(const side of [0,1]){
      c.save();
      if(side){c.translate(480,0);c.scale(-1,1);}
      for(let i=0;i<12;i++){
        const x=i*16,y=144+side*16+Math.floor(i/3)*16;
        const top=snow?"snow":bad?"red_sand":mushroom?"mycelium_side":"grass_block_side";
        block(top,x,y);
        for(let j=1;y+j*16<300;j++){
          const rock=bad?bands[(y/16+j)%6]:snow?j<3?"packed_ice":"stone":j<4?"dirt":"stone";
          block(rock,x,y+j*16,16,rand(3)?"#26162628":"#14132349");
        }
      }
      grove(32,144+side*16,16);
      grove(112,176+side*16,10);
      if(bad)block("dead_bush",80,144+side*16);
      c.restore();
    }
    if(snow)for(let i=0;i<140;i++)box(rand(480),rand(287),2,2,"#f0fbffba");
  }

  function cavern(kind:string){
    const lush=kind==="Lush Caves", basalt=kind==="Basalt Deltas", soul=kind==="Soul Sand Valley";
    const warped=kind==="Warped Forest", crimson=kind==="Crimson Forest";
    const base:Block=lush?"stone":basalt?"smooth_basalt":soul?"soul_soil":"netherrack";
    const floor:Block=lush?"moss_block":soul?"soul_sand":basalt?"basalt_side":warped?"warped_nylium_side":"crimson_nylium_side";
    const fog=lush?"#366858":soul?"#246575":basalt?"#504549":warped?"#097373":"#8a202c";
    box(0,0,480,300,fog);
    for(let x=0;x<480;x+=8){
      const y=96+8*Math.floor(Math.sin(x/28)*4)+rand(40);
      wall(base,x,y,1,26,8,"#09122577");
      if(rand(6)===0)wall(floor,x,0,1,Math.ceil(y/8),8);
    }
    box(0,0,480,300,fog+"b0");
    wall(lush?"water_still":soul?"soul_sand":"lava_still",0,224,30,5);
    for(let i=0;i<30;i++){
      const x=i*16,edge=Math.min(i,29-i),h=1+rand(3);
      wall(base,x,0,1,h);
      if(lush){
        block("moss_block",x,h*16);
        if(rand(2))wall("cave_vines_plant_lit",x,(h+1)*16,1,1+rand(6));
        else if(rand(3)===0)block("spore_blossom",x,(h+1)*16);
      }else if(!rand(6))block("glowstone",x,h*16);
      const y=160+8*edge+16*rand(2)-(basalt?16*rand(7):0);
      if(edge<10){
        wall(basalt?"basalt_side":lush?"clay":base,x,y,1,Math.ceil((300-y)/16),16,"#140c1e38");
        block(floor,x,y);
        if(basalt && !rand(4))block("magma",x,y);
        if(soul && !rand(3))block("soul_fire_0",x,y-16);
        if(warped||crimson)block(warped?"warped_roots":"crimson_roots",x,y-16);
      }
    }
    for(const x of [16,400]){
      if(warped||crimson){
        const cap=warped?"warped_wart_block":"nether_wart_block";
        wall(warped?"warped_stem":"crimson_stem",x+24,96,1,7);
        wall(cap,x-16,80,6,2);wall(cap,x,64,4,1);
        block("shroomlight",x+32,96);
        if(warped){
          wall("twisting_vines_plant",x,144,1,3);block("twisting_vines",x,128);
        }else{
          wall("weeping_vines_plant",x+64,112,1,3);block("weeping_vines",x+64,160);
        }
      }else if(soul){
        for(let i=0;i<3;i++){
          wall("bone_block_side",x+i*32,108+i*16,1,5);
          block("bone_block_side",x+i*32+16,108+i*16);
        }
        block("soul_fire_0",x+32,176);
      }else wall(lush?"water_still":"lava_still",x+16,0,1,19,12);
    }
    for(let i=0;i<65;i++)box(rand(480),rand(300),2,2,lush?"#fff986":warped||soul?"#7efff4":"#ffcc99");
  }
  function end(kind:string){
    box(0,0,480,432,"#150e23");
    for(let i=0;i<410;i++)box(rand(480),rand(432),rand(8)?1:2,1,rand(2)?"#b29bd293":"#77589c80");
    function island(x:number,y:number,s:number,w:number,d:number,shade?:string){
      for(let j=0;j<d;j++){
        const inset=Math.floor(j*w/(2*d));
        for(let i=inset;i<w-inset;i++){
          block("end_stone",x+i*s,y+j*s,s,shade??(j?"#37204175":"#4e2d592a"));
        }
      }
    }
    for(let i=0;i<14;i++)island(rand(480),64+rand(320),4,5+rand(13),3+rand(5),"#271538bb");
    // An End city on the far island, framed by obsidian towers.
    if(kind==="End City"||kind==="End Highlands"){
      island(125,209,8,28,7,"#280f437a");
      for(const [x,y] of [[160,127],[220,78],[300,106]]){
        wall("purpur_pillar_side",x,y,3,Math.ceil((209-y)/6),6);
        for(let f=y;f<188;f+=49){
          wall("end_stone_bricks",x-9,f,6,4,6);
          wall("purpur_block",x-15,f-6,8,1,6);
          wall("purpur_block",x-9,f-12,6,1,6);
          block("purpur_block",x-15,f-12,6);block("purpur_block",x+27,f-12,6);
          box(x+3,f+6,12,12,"#281536");
        }
      }
      box(125,60,224,208,"#230f414c");
    }
    for(let side=0;side<2;side++){
      c.save();
      if(side){c.translate(480,0);c.scale(-1,1);}
      if(kind==="Dragon Roost"){
        const top=93+side*40;
        wall("obsidian",79,top,4,17,10);
        wall("crying_obsidian",79,top,4,1,10);
        block("bedrock",94,top-10,10);
        // Faceted crystal above the pillar.
        for(let i=0;i<10;i++){
          const w=2+2*Math.min(i,9-i);
          box(99-w,top-36+2*i,w*2,2,"#e3b9ff");
          if(w>=6)box(102-w,top-36+2*i,w*2-6,2,"#b53199");
        }
      }
      if(kind==="Small End Islands"||kind==="End Barrens"){
        for(let j=0;j<6;j++)island(rand(148)-24,50+40*j,6+rand(5),4+rand(8),3+rand(4));
        if(kind==="Small End Islands"){
          wall("bedrock",38,114,3,1);
          wall("bedrock",38,146,3,1);
          block("bedrock",54,98);block("bedrock",54,162);
          block("crying_obsidian",54,130);
          box(59,0,6,114,"#ed7cffac");
        }else{
          island(-32,198,16,12,7);
          wall("end_stone_bricks",0,182,6,1);
          wall("purpur_pillar_side",48,102,1,5);
          block("end_rod",48,86);
        }
      }
      if(kind==="End City"){
        wall("purpur_pillar_side",24,56,3,16);
        for(const y of [72,168,264]){
          wall("end_stone_bricks",8,y,5,3);
          wall("purpur_block",-8,y-16,7,1);
          wall("purpur_block",8,y-32,5,1);
          wall("magenta_stained_glass",24,y+16,3,1);
          block("end_rod",72,y-32);
        }
      }
      if(kind==="Dragon Roost"){
        island(-80,224,16,17,7);
        wall("bedrock",0,208,6,1);
        wall("bedrock",32,160,1,3);
        block("dragon_egg",32,144);
      }
      if(kind==="End Highlands"){
        island(-64,225+side*16,16,14,8);
        island(-48,353+side*16,16,10,6);
        for(const [x,y,h] of [[16,225,7],[64,225,3],[104,225,2],[32,353,4]]){
          const floor=y+side*16;
          wall("chorus_plant",x,floor-h*16,1,h);
          block("chorus_flower",x,floor-(h+1)*16);
          if(h>3){
            wall("chorus_plant",x+16,floor-(h-2)*16,2,1);
            block("chorus_plant",x+32,floor-(h-1)*16);
            block("chorus_flower",x+32,floor-h*16);
          }
        }
      }
      c.restore();
    }
  }
  // Fill the space between stops with changing mine supports, ore seams
  // and distant shelves. These tiles are baked once for this flight only.
  function shaft(height:number,world:number,tier:number){
    const nether=world===1, end=world===2;
    const seams:Block[]=["coal_ore","iron_ore","deepslate_gold_ore","deepslate_emerald_ore","deepslate_diamond_ore"];
    const beam=end?"purpur_block":nether?"nether_bricks":"oak_planks";
    box(0,0,480,height,end?"#180e29":nether?"#46121c":"#101625");
    for(let y=0;y<height;y+=16){
      const depth=y/height;
      const rock=end?"end_stone":nether?"blackstone":depth<.42?"stone":"deepslate";
      const accent=end?"obsidian":nether?"netherrack":depth<.56?"tuff":"amethyst_block";
      for(let j=0;j<14;j++)box(rand(480),y+rand(16),2,2,nether?"#ff925b99":"#e6d7ff66");
      const row=y/16;
      if(row%10===3){
        const x=rand(320);
        wall(accent,x,y,18,3,8,"#140d23aa");
        wall(rock,x+24,y+24,10,2,8,"#140d23cc");
      }
      for(const side of [0,1]){
        const w=5+Math.floor(Math.sin(y/57+side*8)*2)+rand(3);
        for(let i=0;i<w;i++){
          const x=(side?29-i:i)*16;
          const ore=nether?rand(2)?"nether_gold_ore":"nether_quartz_ore":end?"crying_obsidian":seams[Math.min(tier,Math.floor(depth*(tier+1)))];
          block(rand(8)?rand(5)?rock:accent:ore,x,y,16,i>=w-2?"#11081876":"#12071729");
        }
        const x=side?400:64;
        wall(beam,x,y,1,1);
        if(row%10===0){
          wall(beam,side?352:0,y,8,1);
          block(end?"end_rod":nether?"soul_lantern":"lantern",side?368:96,y+16);
        }
      }
    }
    for(const x of [80,384])wall("iron_chain",x,0,1,Math.ceil(height/16));
  }

  function scene(index:number,offset:number){
    const kind=biome(index,route);
    seed=128+index*531;
    c.save();c.translate(0,offset);
    c.beginPath();c.rect(0,0,480,300);c.clip();
    if(kind==="Forest")surface();
    else if(kind==="Nether Wastes")nether();
    else if(dimension(index)===2)end(kind);
    else if(kind==="Lush Caves"||dimension(index)===1)cavern(kind);
    else uplands(kind);
    c.restore();
  }
  if(flight){
    scene(completed-1,0);
    if(distance>300){
      c.save();c.translate(0,300);
      c.beginPath();c.rect(0,0,480,distance-300);c.clip();
      shaft(distance-300,dimension(completed-1),flight.tier);
      c.restore();
    }
  }
  scene(completed,distance);
}

type MineProps = {completed?:number;route?:number;flight?:Flight;cover?:boolean};
export function Mine({completed=0,route=0,flight,cover=false}:MineProps){
  const ref=useRef<HTMLCanvasElement>(null);
  const world=dimension(completed);
  useLayoutEffect(()=>{
    const canvas=ref.current!;
    const c=canvas.getContext("2d")!;
    let current=true,frame=0;
    void textures().then(tiles=>{
      if(!current)return;
      if(!flight){
        paint(c,tiles,route,completed,0);
        return;
      }
      // Only a viewport-sized canvas is ever scaled to the launcher size.
      const strip=document.createElement("canvas");
      const distance=dropFor(flight.tier).meters*5;
      strip.width=480;strip.height=distance+300;
      paint(strip.getContext("2d")!,tiles,route,completed,distance,flight);
      const start=performance.now();
      const draw=(now:number)=>{
        const progress=travel(now-start,flight.tier);
        c.drawImage(strip,0,Math.round(progress*distance),480,300,0,0,480,300);
        flight.frame(progress);
        if(progress<1)frame=requestAnimationFrame(draw);
        else flight.land();
      };
      draw(start);
    }).catch(()=>{
      // A missing optional texture must never lock the Next button.
      if(current)flight?.land();
    });
    return ()=>{current=false;cancelAnimationFrame(frame);};
  },[completed,route,flight]);
  return <div className="of-mine" data-world={worlds[world]} data-biome={biome(completed,route)} aria-hidden="true">
    <canvas ref={ref} width={480} height={300}/>
    {!cover && <div className="of-motes">{Array.from({length:18},(_,i)=><i key={i} style={{left:(i*37%100)+"%",top:(i*57%100)+"%",animationDelay:-i*.73+"s"}}/>)}</div>}
  </div>;
}
