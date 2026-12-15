export type LogSummary = Record<"warnings"|"errors"|"crashes"|"memory"|"network"|"graphics"|"mods",number>;
export type Screenshot = {width:number;height:number;pixels:string;preview:string};
export type ReportDiagnostics = {theme:"light"|"oled";performanceMode:"standard"|"ultra";instanceId?:string;gameVersion?:string;loader?:string;recent:string[]};

export async function summarizeLog(file:File):Promise<LogSummary>{
  if(!/\.(log|txt)$/i.test(file.name)||file.size===0)throw Error("Choose a .log or .txt file.");
  // Only counts leave this function. Never copy arbitrary lines, names or paths.
  const tail=await file.slice(-512*1024).text();
  const counts:LogSummary={warnings:0,errors:0,crashes:0,memory:0,network:0,graphics:0,mods:0};
  for(const line of tail.split(/\r?\n/)){
    if(/\bWARN(?:ING)?\b/i.test(line))counts.warnings++;
    if(/\b(?:ERROR|FATAL|SEVERE)\b/i.test(line))counts.errors++;
    if(/crash report|game crashed|fatal error/i.test(line))counts.crashes++;
    if(/OutOfMemoryError|Java heap space|GC overhead/i.test(line))counts.memory++;
    if(/ConnectException|UnknownHostException|SocketTimeoutException|connection timed out/i.test(line))counts.network++;
    if(/OpenGL error|GLFW error|failed to create window|Vulkan error/i.test(line))counts.graphics++;
    if(/MixinApplyError|ModResolutionException|Incompatible mods|ModLoadingException/i.test(line))counts.mods++;
  }
  return counts;
}
export function logText(counts:LogSummary){
  return Object.entries(counts).map(([key,n])=>key[0].toUpperCase()+key.slice(1)+" "+n).join(" · ");
}

export async function prepareScreenshot(file:File):Promise<Screenshot>{
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>12*1024*1024)
    throw Error("Choose a PNG, JPEG or WebP up to 12 MB.");
  const image=await createImageBitmap(file);
  try{
    if(image.width*image.height>24000000)throw Error("Choose an image under 24 megapixels.");
    const canvas=document.createElement("canvas");
    const ctx=canvas.getContext("2d",{alpha:false,willReadFrequently:true});
    if(!ctx)throw Error("Screenshot preview unavailable.");
    let scale=Math.min(1,1280/Math.max(image.width,image.height),Math.sqrt(1000000/(image.width*image.height)));
    for(let attempt=0;attempt<8;attempt++){
      const width=canvas.width=Math.max(1,Math.floor(image.width*scale));
      const height=canvas.height=Math.max(1,Math.floor(image.height*scale));
      ctx.drawImage(image,0,0,width,height);
      const rgba=ctx.getImageData(0,0,width,height).data;
      const rgb=new Uint8Array(height*(1+3*width));
      let to=0,from=0;
      for(let y=0;y<height;y++){
        to++; // PNG filter byte, always zero.
        for(let x=0;x<width;x++){
          rgb[to++]=rgba[from++];rgb[to++]=rgba[from++];rgb[to++]=rgba[from++];from++;
        }
      }
      const stream=new Blob([rgb]).stream().pipeThrough(new CompressionStream("deflate"));
      const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
      if(bytes.length<=192*1024){
        let binary="";
        for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
        return {width,height,pixels:btoa(binary),preview:canvas.toDataURL("image/png")};
      }
      scale*=Math.min(.82,Math.sqrt(180*1024/bytes.length));
    }
    throw Error("Crop the screenshot and try again.");
  }finally{image.close();}
}

export type SystemInfo = {
  cpu?: string; gpu?: string; osVersion?: string; ramGiB?: number; javaMajor?: number; modCount?: number;
};

export function systemPreview(raw: SystemInfo | null): SystemInfo {
  const result: SystemInfo = {};
  const text = (v?: string) => v && /^[a-zA-Z0-9][a-zA-Z0-9 ()@.,_+®™-]{0,119}$/.test(v) ? v : undefined;
  const cpu=text(raw?.cpu), os=text(raw?.osVersion);
  if(cpu) result.cpu=cpu;
  if(os) result.osVersion=os;
  for(const [key,min,max] of [["ramGiB",1,65536],["javaMajor",1,255],["modCount",0,100000]] as const) {
    const n=raw?.[key];
    if(n!=null && Number.isSafeInteger(n) && n>=min && n<=max) result[key]=n;
  }
  // Ask only when previewing diagnostics. Exclude driver IDs and ANGLE backend details.
  const gl=document.createElement("canvas").getContext("webgl");
  if(gl) {
    try {
      const ext=gl.getExtension("WEBGL_debug_renderer_info");
      const renderer=ext && String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      const gpu=text(renderer?.replace(/^ANGLE\s*\([^,]+,\s*/, "").split(/ Direct3D| OpenGL| \(0x|, /)[0].trim());
      if(gpu) result.gpu=gpu;
    } finally { gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  }
  return result;
}

export function systemRows(info: SystemInfo) {
  return [
    ["Operating system",info.osVersion],["CPU",info.cpu],["Launcher GPU",info.gpu],
    ["Memory",info.ramGiB && info.ramGiB+" GiB"],["Java",info.javaMajor],
    ["Mod JARs",info.modCount],
  ].filter(([,value])=>value!=null);
}

export type Region = { x:number; y:number; width:number; height:number };
export async function editScreenshot(shot:Screenshot, box:Region, redact:boolean) {
  const image=new Image();
  image.src=shot.preview;
  await image.decode();
  const canvas=document.createElement("canvas");
  canvas.width=redact?shot.width:box.width;
  canvas.height=redact?shot.height:box.height;
  const ctx=canvas.getContext("2d");
  if(!ctx) throw Error("Image editing unavailable.");
  ctx.drawImage(image,redact?0:-box.x,redact?0:-box.y);
  if(redact) {
    ctx.fillStyle="#000";
    ctx.fillRect(box.x,box.y,box.width,box.height);
  }
  const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Could not edit image."))));
  return prepareScreenshot(new File([png],"edited.png",{type:"image/png"}));
}
