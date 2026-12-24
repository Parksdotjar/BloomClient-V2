import {isLeasedCloakArtwork} from "./cloak-artwork";

export type DetailClip = {
  detailWidth?:number; detailHeight?:number; detailHash?:string; detailUrl?:string;
  detailBytes?:number; detail?:string; frameCount:number;
};
const limit=32*1024*1024;

async function read(clip:DetailClip,signal:AbortSignal){
  if(clip.detail){
    if(clip.detail.length>Math.ceil(limit/3)*4)throw Error("Oversized local track");
    return (await fetch("data:application/octet-stream;base64,"+clip.detail,{signal})).arrayBuffer();
  }
  const url=clip.detailUrl!;
  if(!isLeasedCloakArtwork(url)&&!/^https:\/\/api\.north\.bloomclient\.org\/minecraft\/v1\/partners\/assets\/[a-f\d-]{36}\/[a-f\d-]{36}\/detail$/.test(url))
    throw Error("Invalid detail origin");
  const response=await fetch(url,{signal,redirect:"error",credentials:"omit",referrerPolicy:"no-referrer"});
  const size=Number(response.headers.get("content-length"));
  if(!response.ok||size!==clip.detailBytes||size<10||size>limit)throw Error("Invalid detail size");
  const bytes=await response.arrayBuffer();
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
  if(hash!==clip.detailHash||bytes.byteLength!==size)throw Error("Invalid detail hash");
  return bytes;
}

async function index(clip:DetailClip,signal:AbortSignal){
  const bytes=await read(clip,signal);
  const data=new DataView(bytes);
  if(data.getUint32(0)!==0x44434831||data.getUint16(4)!==clip.detailWidth||
     data.getUint16(6)!==clip.detailHeight||data.getUint16(8)!==clip.frameCount)throw Error("Invalid track");
  const frames:Uint8Array<ArrayBuffer>[]=[];
  let pos=10;
  for(let i=0;i<clip.frameCount;i++){
    const n=data.getUint32(pos);pos+=4;
    if(n>12*1024*1024||pos+n>bytes.byteLength||(!n&&!i))throw Error("Invalid frame");
    frames.push(n?new Uint8Array(bytes,pos,n):frames[i-1]);
    pos+=n;
  }
  if(pos!==bytes.byteLength)throw Error("Invalid length");
  return frames;
}

// Demand driven by the visible viewer. A slow decoder skips intervening frames.
export function detailPlayback(clip:DetailClip,present:(frame:ImageBitmap)=>void){
  const request=new AbortController();
  let frames:Uint8Array<ArrayBuffer>[]|undefined,busy=false,shown:Uint8Array<ArrayBuffer>|undefined,failed=false;
  return {
    show(i:number){
      if(busy||failed||request.signal.aborted||i<0||frames&&shown===frames[i])return;
      busy=true;
      void (async()=>{
        frames??=await index(clip,request.signal);
        request.signal.throwIfAborted();
        const encoded=frames[i];
        const frame=await createImageBitmap(new Blob([encoded],{type:encoded[0]===137?"image/png":"image/jpeg"}));
        try {
          request.signal.throwIfAborted();
          if(frame.width!==clip.detailWidth||frame.height!==clip.detailHeight)throw Error("Invalid frame dimensions");
          present(frame);shown=frames[i];
        }finally{frame.close();}
      })().catch(()=>{failed=true;frames=undefined;shown=undefined;}).finally(()=>{busy=false;});
    },
    get ready(){return !!shown;},
    dispose(){request.abort();frames=undefined;shown=undefined;},
  };
}
