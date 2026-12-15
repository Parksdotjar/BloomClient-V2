import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { StackIcon, CaretDownIcon, SpeakerHighIcon, SpeakerSlashIcon } from "../launcher-icons";
import { Mine, biome, dimensionName, Ore, OrefallLogo, ink, ores } from "./OrefallArt";
import { mineSounds } from "./orefall-audio";
import { cartHeight, dropFor, type Flight } from "./orefall-descent";
import "./games.css";

type Nav = { playing:boolean; select:(open:boolean)=>void };
type Hit = { title:string; name:string; points:number; tier:number; tip?:string };
type State = {
  run:string|null; prompt:string|null; remaining:number; results:Hit[]; score:number;
  feedback:{suggestion:string|null}|null; review:string[][][]|null;
};
type Response = { status:string; data?:State };
const points=[15,35,55,80,100];
const practice=false;

export function GamesSidebar({playing,select}:Nav){
  return <nav className="desktop-context-links games-nav" aria-label="Game library">
    <h2>Games</h2>
    <button aria-current={!playing?"page":undefined} onClick={()=>select(false)}>
      <StackIcon size={18}/><span className="segment-label">All games</span>
    </button>
    <button aria-current={playing?"page":undefined} onClick={()=>select(true)}>
      <Ore tier={4} size={18}/><span className="segment-label">Orefall</span>
    </button>
  </nav>;
}

export function GamesPage({player,playing,select}:Nav & {player?:string}){
  if(playing)return <Orefall player={player} exit={()=>select(false)}/>;
  return <section className="games-library">
    <h1>Games</h1>
    <div className="games-grid">
      <button onClick={()=>select(true)} aria-label="Play Orefall">
        <div className="games-cover"><Mine cover/><OrefallLogo/></div>
        <div><span><strong>Orefall</strong><small>Minecraft trivia · 7 questions</small></span><img className="of-ore" alt="" width="28" height="28" src="/orefall/diamond_pickaxe.png"/></div>
      </button>
    </div>
  </section>;
}

function muted(){
  try{return localStorage.getItem("delight-orefall-muted")==="true";}catch{return false;}
}

function Orefall({player,exit}:{player?:string;exit:()=>void}){
  const [audio]=useState(mineSounds);
  const [silent,setSilent]=useState(muted);
  const [state,setState]=useState<State>();
  const [error,setError]=useState("");
  const [guide,setGuide]=useState(false);
  const [review,setReview]=useState(false);
  const [expanded,setExpanded]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [answer,setAnswer]=useState("");
  const [feedback,setFeedback]=useState<{suggestion:string|null}|null>(null);
  const [seconds,setSeconds]=useState(25);
  const [flight,setFlight]=useState<Flight>();
  const hoist=useRef<HTMLDivElement>(null);
  const meter=useRef<HTMLSpanElement>(null);
  const counter=useRef<HTMLElement>(null);
  const travelMeter=useRef<HTMLElement>(null);
  const pending=useRef(false);
  const end=useRef(0);
  const input=useRef<HTMLInputElement>(null);
  const main=useRef<HTMLDivElement>(null);
  const timerBar=useRef<HTMLDivElement>(null);
  const alive=useRef(true);
  const results=state?.results??[], count=results.length, last=results.at(-1);
  const depth=results.reduce((n,hit)=>n+dropFor(hit.tier).meters,0);
  const route=parseInt(state?.run?.slice(0,8)??"0",16);
  const impact=!!flight;
  const shown=(state?.score??0)-(flight?last?.points??0:0);
  const stop=flight?count-1:count;
  const playing=!!state?.prompt;
  const complete=!!state?.review;
  const layer=dimensionName(stop);
  const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.animations==="off" || document.documentElement.dataset.performance==="ultra";

  function animate(target:HTMLElement|null, frames:Keyframe[],duration:number){
    if(target && !reduced())target.animate(frames,{duration,easing:"ease-out"});
  }
  function shake(){
    animate(input.current?.parentElement??null,[0,-7,6,-4,3,0].map(x=>({transform:"translateX("+x+"px)"})),265);
    audio.warn();
  }

  function descend(hit:Hit){
    const {tier,points}=hit;
    const {meters,ms,ticks}=dropFor(tier);
    if(reduced()){audio.land(tier);return;}
    audio.release(tier,ms/1000);
    let tooth=0;
    setFlight({
      tier,
      frame(progress){
        const distance=Math.round(progress*meters);
        if(hoist.current)hoist.current.style.height=cartHeight(tier,progress);
        if(meter.current)meter.current.textContent=(depth+distance)+" m";
        if(travelMeter.current)travelMeter.current.textContent=distance+" m";
        if(counter.current)counter.current.textContent=((state?.score??0)+Math.floor(points*progress))+" pts";
        const step=Math.floor(progress*(ticks+1));
        if(step>tooth && step<=ticks){
          tooth=step;
          audio.ratchet(step,tier);
        }
      },
      land(){
        setFlight(undefined);
        audio.land(tier);
        const power=.45+tier*.31;
        animate(main.current,[[0,0],[0,6],[-3,-4],[4,3],[-2,1],[1,-1],[0,0]].map(([x,y])=>({
          transform:"translate("+x*power+"px,"+y*power+"px)"
        })),220+tier*39);
      },
    });
  }

  async function send(action:"status"|"play"|"next"|"answer",value=""){
    if(pending.current)return;
    if(!player){setError("Sign in to Minecraft to play Orefall.");return;}
    if(action!=="status"){audio.enable(!silent);audio.click();}
    pending.current=true;
    setBusy(true);setError("");
    const started=performance.now();
    try{
      const body=action==="status"?{action}:{action,run:state?.run??null,
        ...(action==="play"?{}:{index:count}),...(action==="answer"?{answer:value}:{})};
      const reply=await invoke<Response>("orefall",{player,body});
      if(!alive.current)return;
      if(reply.status!=="ready" || !reply.data){
        setError(reply.status==="signed_out"?"Sign in to play Orefall.":reply.status==="limited"?
          "Too many attempts. Try again in a minute.":"Can't reach the mine. Reconnect to resume your run.");
        return;
      }
      const next=reply.data;
      const now=performance.now();
      const due=now+next.remaining-(now-started)/2;
      end.current=playing && next.prompt===state?.prompt?Math.min(end.current,due):due;
      if(next.remaining) setSeconds(Math.max(0,Math.ceil((end.current-now)/1000)));
      setState(next);setFeedback(next.feedback);
      if(next.feedback)shake();
      else setAnswer("");
      if(next.run!==state?.run){setExpanded(null);setReview(!!next.review);}
      if(action==="status" && next.review && count===0)setReview(true);
      if(next.results.length>count && (action!=="status" || playing)){
        descend(next.results.at(-1)!);
      }
    }catch{if(alive.current)setError("The mine is offline. Reconnect to check this run.");}
    finally{pending.current=false;if(alive.current)setBusy(false);}
  }
  useEffect(()=>{
    alive.current=true;
    void send("status");
    return ()=>{alive.current=false;audio.dispose();};
  },[]);
  useEffect(()=>{
    if(!playing || busy || error)return;
    input.current?.focus();
    // Select after React renders the proposed spelling. The original stays
    // in answer until the player edits, confirms, or presses Escape.
    if(state?.feedback)input.current?.select();
    let previous=26;
    function tick(){
      const remaining=Math.max(0,end.current-performance.now());
      const left=Math.ceil(remaining/1000);
      if(timerBar.current)timerBar.current.style.transform="scaleX("+Math.min(1,remaining/25000)+")";
      if(left!==previous){
        setSeconds(left);
        if(left>0 && left<=5)audio.tick();
        previous=left;
      }
      if(!remaining)void send("status");
    }
    tick();
    const id=setInterval(tick,100);
    return ()=>clearInterval(id);
  },[state,busy,error]);
  useEffect(()=>{
    if(!busy && !playing && !impact && !error && !review)main.current?.querySelector<HTMLButtonElement>(".of-primary")?.focus({preventScroll:true});
  },[busy,playing,impact,error,review,guide]);

  useEffect(()=>{
    if(review && expanded!==null)main.current?.querySelector(".of-log button[aria-expanded=true]")?.scrollIntoView({block:"start"});
  },[expanded,review]);

  function advance(){
    if(impact||busy)return;
    if(complete){audio.finish();setReview(true);setExpanded(null);}
    else void send("next");
  }

  const settings=<button className="of-btn of-audio" aria-label={silent?"Enable sound":"Mute sound"}
    title={silent?"Enable sound":"Mute sound"} onClick={()=>{
      setSilent(!silent);audio.enable(silent);audio.click();
      try{localStorage.setItem("delight-orefall-muted",String(!silent));}catch{/* Session preference only. */}
    }}>{silent?<SpeakerSlashIcon size={19}/>:<SpeakerHighIcon size={19}/>}</button>;

  return <div ref={main} className={"orefall"+(state?.run?" of-active":"")}
    onKeyDown={e=>{
      if(e.key==="Escape"){e.stopPropagation(); if(guide)setGuide(false);else if(feedback){setFeedback(null);input.current?.focus();}else exit();}
      if(e.key==="Enter" && e.repeat)e.preventDefault();
    }}>
    <Mine completed={count} route={route} flight={flight}/>
    {state?.run && !review && <div ref={hoist} className="of-hoist" aria-hidden="true"
      style={{height:cartHeight(last?.tier??-1, !last||playing||impact?0:1)}}>
      <div className="of-chain"/><div className="of-lift"><img alt="" src="/orefall/minecart.png"/></div>
      <span ref={meter}>{(depth-(flight?dropFor(flight.tier).meters:0))+" m"}</span>
    </div>}
    <div className="of-shade"/>
    <div className="of-top">
      {state?.run ? <div className="of-stats"><strong ref={counter}>{shown+" pts"}</strong><span>{layer}</span><small>{biome(stop,route)}</small></div> :
        <small>{practice?"Practice · ":""}Java 26.4</small>}
      {state?.run && <div className="of-slots" aria-label={count+" of 7 answered"}>
        {Array.from({length:7},(_,i)=><span className={playing && i===count?"current":""} key={i}>
          {results[i] ? results[i].tier>=0?<Ore tier={results[i].tier} size={26}/>:"×":i+1}
        </span>)}
      </div>}
      {settings}
    </div>
    {error ? <div className="of-stage"><h2>{error}</h2><button className="of-btn" onClick={player?()=>send("status"):exit}>{player?"Reconnect":"Back to games"}</button></div>
    : !state?.run ? guide ?
      <div className="of-stage"><section className="of-guide">
        <h2>How to play</h2>
        <p>You have 25 seconds to find one of 20+ answers. Think beyond the obvious to dig deeper. Try again after a miss or press Enter to accept a spelling fix.</p>
        <div className="of-prices">{ores.map((name,i)=><span key={name}><Ore tier={i}/>{name}<b>{points[i]}</b></span>)}</div>
        <p>Every run has seven questions. Check all the answers at the end. Leaving keeps the timer running.</p>
        <button className="of-btn of-primary" onClick={()=>setGuide(false)}>Back</button>
      </section></div> :
      <div className="of-menu">
        <div className="of-brand"><OrefallLogo/><em>Minecraft trivia!</em></div>
        <div className="of-menu-buttons">
          <button className="of-btn of-primary" disabled={busy||!state} onClick={()=>send("play")}>{busy?"Loading...":"Play"}</button>
          <button className="of-btn" onClick={()=>{audio.enable(!silent);audio.click();setGuide(true);}}>How to play</button>
        </div>
        <span>7 questions · 20+ answers each · Unlimited runs</span>
      </div>
    : review && state.review ? <div className="of-stage of-review">
        <div className="of-summary"><h2>{state.score} / 700 points</h2><span>{Math.round(depth)} m · {results.filter(r=>r.points).length} of 7 correct</span></div>
        <div className="of-log" aria-label="Open a question to see all answers">
          {results.map((r,i)=><section key={i}>
            <button aria-expanded={expanded===i} onClick={()=>{audio.click();setExpanded(expanded===i?null:i);}}>
              <span>{i+1}. {r.title}</span>
              <b style={{color:ink[r.tier]}}>{r.tier>=0&&<Ore tier={r.tier} size={21}/>}{r.name} +{r.points}</b>
              <CaretDownIcon size={16}/>
            </button>
            {expanded===i && <div className="of-answers">
              {r.tip && <p>{r.tip}</p>}
              {state.review![i].map((group,tier)=><div key={tier}>
                <b style={{color:ink[tier]}}><Ore tier={tier} size={23}/>{ores[tier]} · {points[tier]}</b>
                <span>{group.map((a,j)=><span key={a}>{j>0?" · ":""}{a===r.name?<strong>{a}</strong>:a}</span>)}</span>
              </div>)}
            </div>}
          </section>)}
        </div>
        <button className="of-btn of-primary" disabled={busy} onClick={()=>send("play")}>Play again</button>
      </div>
    : playing ? <form className="of-stage of-question" onSubmit={e=>{
      e.preventDefault();
      const value=feedback?.suggestion??answer.trim();
      if(!value){shake();return;}
      void send("answer",value);
    }}>
      <div className="of-question-box">
        <div className="of-round"><span>Question {count+1} / 7</span><span>{seconds}s</span></div>
        <div className="of-clock"><div ref={timerBar} data-low={seconds<=5}/></div>
        <h2 id="of-question">{state.prompt}</h2>
        <div className="of-field">
          <input ref={input} aria-labelledby="of-question" aria-describedby="of-hint" maxLength={80} readOnly={busy} autoComplete="off" spellCheck={false}
            placeholder="Type an answer..." value={feedback?.suggestion??answer} onChange={e=>{setFeedback(null);setAnswer(e.target.value);}}/>
        </div>
        <div className="of-hint" id="of-hint" role="status">{feedback ? feedback.suggestion ?
          <>Did you mean <strong>{feedback.suggestion}</strong>? Enter to confirm · Esc to undo</> : "Try another answer. You still have time!" : null}</div>
        <div className="of-actions"><button type="button" className="of-btn" disabled={busy} onClick={()=>send("answer","")}>Pass</button>
          <button className="of-btn of-primary" disabled={busy}>{feedback?.suggestion?"Confirm":"Submit"}</button></div>
      </div>
    </form> : flight ? <div className="of-stage of-fall" aria-hidden="true">
      {flight.tier>=0 && <div style={{color:ink[flight.tier]}}>
        <Ore tier={flight.tier} size={56+8*flight.tier}/>
        <span>{ores[flight.tier]}</span><strong ref={travelMeter}>0 m</strong>
      </div>}
    </div> : last && <div className="of-stage of-reveal" key={count} aria-live="polite">
      <div className="of-find" data-tier={last.tier}>
        {last.tier>=0 && <div className="of-gem"><Ore size={60+last.tier*12} tier={last.tier}/>{Array.from({length:8+4*last.tier},(_,i)=><i key={i} style={{transform:"rotate("+360/(8+4*last.tier)*i+"deg)",color:ink[last.tier]}}/>)}</div>}
        <h2 data-long={last.name.length>22?"":undefined}>{last.name}</h2>
        <strong style={{color:ink[last.tier]}}>{last.tier>=0?ores[last.tier]+"  ·  +"+last.points+" pts  ·  "+dropFor(last.tier).meters+" m":"No points this round"}</strong>
        <span>{last.title}</span>
        {last.tip && <small>{last.tip}</small>}
      </div>
      <button className="of-btn of-primary" disabled={impact||busy} onClick={advance}>{complete?"Review answers":"Next question"}</button>
    </div>}
  </div>;
}
