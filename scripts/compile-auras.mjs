import { readFileSync,writeFileSync } from 'node:fs';
import { zipSync,strToU8 } from 'fflate';
import { Matrix4,Euler } from 'three';
import { PNG } from 'pngjs';
import { stage } from './delight-wings.mjs';

// Compile the two approved Draft 01 projects, with a fixed archive timestamp.
for (const [name,id] of [['Snow Aura','snow-aura'],['Waffle Flurry','waffle-flurry']]) {
 const snow=id==='snow-aura';
 const dir=process.argv[2]+'/'+name+'/Draft 01/';
 const read=file=>readFileSync(dir+file);
 const project=JSON.parse(read(id+'.delight')),seq=JSON.parse(read(project.sequences[0]));
 const colors=Object.keys(project.materials);
 const texture=read(project.materials[colors[0]].baseColor), atlas=PNG.sync.read(texture);
 const defaults={left:project.materials[colors[0]].color,right:project.materials[colors.at(-1)].color,
  aura:{density:100,size:100,spread:100,opacity:100,speed:100,sway:100}};
 const groups=project.nodes.filter(n=>n.kind==='group');
 const aura=[],batches=[],tracks=[];
 const thumb=new PNG({width:192,height:192});
 const round=v=>Math.round(v*100000)/100000;
 for(const [matrix,g] of groups.entries()){
   const [x,,z]=g.position;
   aura.push([round(x),round(z-2),snow?matrix*13%32/32:Math.floor(matrix/4)*5%14/14]);
   tracks.push(Object.fromEntries(seq.tracks.filter(t=>t.target===g.id).map(t=>[t.channel,t])));
   for(const part of project.nodes.filter(p=>p.parent===g.id)){
     if(part.rotation[1])continue; // Single camera-facing sprite.
     const mix=colors.indexOf(part.material)/(colors.length-1);
     const {originPx:[u,v],sizePx:[w,h]}=part.uv.faces.front;
     const [width,height]=part.size;
     const vertices=[[0,1],[1,1],[1,0],[0,0]].flatMap(([a,b])=>[(a-.5)*width,(.5-b)*height,0,0,0,1,(u+a*w)/atlas.width,(v+b*h)/atlas.height]);
     batches.push({matrix,texture:'texture-0.png',tint:mix===1?'right':'left',mix,vertices,fullBright:true});
     if(matrix===0){
       const rgb=project.materials[part.material].color.slice(1).match(/../g).map(s=>parseInt(s,16));
       for(let py=0;py<160;py++)for(let px=0;px<160;px++){
         const k=4*((v+Math.floor(py*h/160))*atlas.width+u+Math.floor(px*w/160));
         if(atlas.data[k+3])thumb.data.set([...rgb.map(c=>Math.round(c*atlas.data[k]/255)),255],4*((16+py)*192+16+px));
       }
     }
   }
 }
 function sample(track,time,fallback){
   if(!track)return fallback;
   const keys=track.keys,i=keys.findIndex(k=>k.timeMs>=time),b=keys[i];
   if(!i||b.timeMs===time)return b.value;
   const a=keys[i-1];
   if(track.interpolation==='step')return a.value;
   return a.value.map((v,k)=>v+(b.value[k]-v)*(time-a.timeMs)/(b.timeMs-a.timeMs));
 }
 const frames=[];
 for(let time=0;time<=6000;time+=50){
   const matrices=tracks.map(t=>{
     const [x,y,z]=sample(t.position,time),s=sample(t.scale,time);
     const m=new Matrix4().makeRotationFromEuler(new Euler(...sample(t.rotation,time,[0,0,0]).map(a=>a*Math.PI/180)));
     const scale=sample(t.visibility,time,true)?s[0]:0;
     m.scale({x:scale,y:scale,z:scale}).setPosition(x,y,z);
     return m.elements.map(round);
   });
   frames.push({time,matrices});
 }
 const wing={format:1,name,id,slot:'aura',defaults,duration:6000,aura,frames,batches};
 const bytes=zipSync({'wing.json':strToU8(JSON.stringify(wing)),'texture-0.png':texture,'preview.png':PNG.sync.write(thumb)},{mtime:new Date(2020,0,1)});
 const file=process.argv[3]+'/'+id+'.zip';
 writeFileSync(file,bytes);stage(file);
}
