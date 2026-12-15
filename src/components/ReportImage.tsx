import { useRef, useState, type PointerEvent } from "react";
import type { Region, Screenshot } from "./report-diagnostics";

export function ReportImage({shot, disabled, apply, editing, setEditing}: {
  shot: Screenshot; disabled: boolean; apply: (box:Region,redact:boolean)=>void;
  editing:boolean; setEditing:(value:boolean)=>void;
}) {
  const [box, setBox]=useState<Region>();
  const origin=useRef<{x:number;y:number} | null>(null);
  function point(e:PointerEvent<HTMLDivElement>) {
    const r=e.currentTarget.getBoundingClientRect();
    return { x: Math.round(shot.width*Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))),
      y: Math.round(shot.height*Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))) };
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const a=origin.current;
    if(!a || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b=point(e);
    const width=Math.abs(a.x-b.x),height=Math.abs(a.y-b.y);
    setBox(width && height ? {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width,height}:undefined);
  }
  return <figure>
    {editing ? <div className="report-crop" onPointerDown={e=>{
      if(!e.isPrimary || e.button!==0 || disabled)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      origin.current=point(e); setBox(undefined);
    }} onPointerMove={move} onPointerUp={e=>{move(e);origin.current=null;}}
      onLostPointerCapture={()=>{origin.current=null;}}>
      <img src={shot.preview} alt="Select an area to crop or hide" draggable={false}/>
      {box && <span style={{left:100*box.x/shot.width+"%",top:100*box.y/shot.height+"%",
        width:100*box.width/shot.width+"%",height:100*box.height/shot.height+"%"}}/>}
    </div> : <button type="button" className="report-image" disabled={disabled} aria-label="Edit screenshot"
      onClick={()=>setEditing(true)}><img alt="Screenshot to send" src={shot.preview}/></button>}
    <figcaption>{editing ? "Drag over the part to keep or black out." : "Click the image to crop or hide private details."}</figcaption>
    {editing && <div className="report-files">
      <button type="button" disabled={disabled || !box} onClick={()=>box && apply(box,false)}><span className="segment-label">Crop</span></button>
      <button type="button" disabled={disabled || !box} onClick={()=>box && apply(box,true)}><span className="segment-label">Black out</span></button>
      <button type="button" disabled={disabled} onClick={()=>{setBox(undefined);setEditing(false);}}><span className="segment-label">Cancel edit</span></button>
    </div>}
  </figure>;
}
