import type { CapeAnimation } from "../components/CapePreview";
import { loadCloakImage } from "./cloak-artwork";
import { startVisibleInterval } from "./foreground-work";

// A visible card only needs the 10 × 16 outer panel, about 8% of the full UV layout.
function faces(clip: CapeAnimation, image: HTMLImageElement) {
  const {frameWidth:w,frameHeight:h,columns,rows,frameCount}=clip;
  if(image.naturalWidth!==columns*w || image.naturalHeight!==rows*h) throw Error("Invalid animation sheet");
  const sheet=document.createElement("canvas");
  const width=Math.min(160,w*10/64), height=width*16/10;
  sheet.width=columns*width;
  sheet.height=rows*height;
  const ctx=sheet.getContext("2d")!;
  for(let i=0;i<frameCount;i++){
    const x=i%columns,y=Math.floor(i/columns);
    ctx.drawImage(image,x*w+w/64,y*h+h/32,w*10/64,h/2,x*width,y*height,width,height);
  }
  return {sheet,width,height};
}

function createPlayback(clip: CapeAnimation) {
  const request=new AbortController();
  const targets=new Set<HTMLCanvasElement>();
  const {fps,columns,frameCount,loop}=clip;
  let stop:(()=>void)|undefined;
  let paint:((canvas:HTMLCanvasElement)=>void)|undefined;
  void loadCloakImage(clip.atlasUrl,request.signal).then(image=>{
    request.signal.throwIfAborted();
    return faces(clip,image);
  }).then(({sheet,width,height})=>{
    request.signal.throwIfAborted();
    const start=performance.now();
    let index=-1;
    paint=canvas=>{
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      const ctx=canvas.getContext("2d")!;
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(sheet,index%columns*width,Math.floor(index/columns)*height,width,height,0,0,width,height);
      canvas.hidden=false;
    };
    const draw=()=>{
      const tick=Math.floor((performance.now()-start)*fps/1000);
      const next=loop?tick%frameCount:Math.min(tick,frameCount-1);
      if(next===index)return;
      index=next;
      targets.forEach(paint!);
      if(!loop&&index===frameCount-1)stop?.();
    };
    stop=startVisibleInterval(draw,1000/fps);
    draw();
  }).catch(()=>{ /* The static thumbnail remains available. */ });
  return {
    add(canvas:HTMLCanvasElement){targets.add(canvas);paint?.(canvas);},
    remove(canvas:HTMLCanvasElement){
      targets.delete(canvas);
      if(targets.size)return;
      stop?.();
      request.abort();
      visible.delete(clip.atlasUrl);
    },
  };
}

// One decode and timer per visible revision. No offscreen or hidden-window polling.
const visible=new Map<string,ReturnType<typeof createPlayback>>();
export function observeCard(canvas:HTMLCanvasElement,clip:CapeAnimation) {
  let playback:ReturnType<typeof createPlayback>|undefined;
  const detach=()=>{playback?.remove(canvas);playback=undefined;canvas.hidden=true;};
  const observer=new IntersectionObserver(entries=>{
    if(!entries[entries.length-1].isIntersecting){detach();return;}
    if(playback||clip.frameCount<2||clip.frameCount>120||!(clip.fps>0&&clip.fps<=30))return;
    playback=visible.get(clip.atlasUrl)??createPlayback(clip);
    visible.set(clip.atlasUrl,playback);
    playback.add(canvas);
  });
  observer.observe(canvas.parentElement!);
  return ()=>{observer.disconnect();detach();};
}
