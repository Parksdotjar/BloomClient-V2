import { startVisibleInterval } from "../services/foreground-work";
import { useEffect, useRef, useState } from "react";
import { ArrowClockwiseIcon, ArrowRightIcon, BellIcon } from "../launcher-icons";
import { invoke } from "../services/invoke";
import { useAlertSetting, type CreatorDrop, type DropFeed } from "../services/drop-alerts";
import { usePartnerPicture } from "../services/partner-picture";
import "./creator-drops.css";

function countdown(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const days = Math.floor(seconds / 86400);
  return (days ? days + "d " : "") + [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(":");
}
const date = new Intl.DateTimeFormat(undefined, {month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});

function DropCard({ drop, now, open }: { drop: CreatorDrop; now: number; open: (partner: string, item: string) => void }) {
  const picture = usePartnerPicture(drop.coverUrl);
  const crop = drop.coverCrop;
  const position = (crop?.x ?? 50) + "% " + (crop?.y ?? 50) + "%";
  const deadline = drop.live ? drop.endsAt : drop.startsAt;
  const changing = deadline !== null && deadline <= now;
  return <article className="drop-card">
    {picture && <div className="drop-banner"><img alt="" src={picture.src} style={{ objectPosition:position, transformOrigin:position, transform:"scale(" + (crop?.zoom ?? 1) + ")" }}/></div>}
    <div className="drop-details">
      <small>{drop.displayName} · {drop.count} {drop.count === 1 ? "cloak" : "cloaks"}</small>
      <h3>{drop.name}</h3>
      <div className="drop-clock">{changing ? "Checking availability…" : deadline === null ? "Available now" :
        <>{drop.live ? "Ends in" : "Opens in"} <b>{countdown(deadline-now)}</b></>}</div>
      <small>{date.format(deadline ?? drop.startsAt)}</small>
      {drop.live && !changing && <div className="published-actions">{drop.ids.map((id,i) =>
        <button type="button" key={id} onClick={()=>open(drop.partnerId,id)}>{drop.titles[i]}<ArrowRightIcon size={14}/></button>)}</div>}
    </div>
  </article>;
}

export function CreatorDrops({accountId, signIn, open}: {accountId?: string; signIn: () => void; open: (partner: string, item: string) => void}) {
  const {enabled,toggle} = useAlertSetting(accountId);
  const [feed,setFeed] = useState<DropFeed>();
  const [now,setNow] = useState(0);
  const [error,setError] = useState(false);
  const [busy,setBusy] = useState(false);
  const refresh = useRef<() => void>(()=>{});
  useEffect(()=>{
    let stopped=false, pending=false, sync=0, received=0, next=0;
    async function load() {
      if (pending || stopped || document.hidden) return;
      pending=true;
      setBusy(true);
      try {
        const data=await invoke<DropFeed>("published_partners",{lookup:"drops"});
        if (stopped) return;
        if (!Array.isArray(data?.drops) || !Number.isFinite(data.now)) throw Error();
        received=performance.now();
        sync=data.now;
        next=received+60000;
        for (const drop of data.drops) {
          const end=drop.live ? drop.endsAt : drop.startsAt;
          if (end!==null) next=Math.min(next,received+Math.max(1000,end-sync));
        }
        setFeed(data);setNow(sync);setError(false);
      } catch {
        next=performance.now()+15000;
        if (!stopped) setError(true);
      } finally {
        pending=false;
        if (!stopped) setBusy(false);
      }
    }
    refresh.current=load;
    const timer=startVisibleInterval(()=>{
      if (document.hidden) return;
      const time=performance.now();
      if (sync) setNow(sync+time-received);
      if (time>=next) void load();
    },1000);
    document.addEventListener("visibilitychange",load);
    void load();
    return ()=>{stopped=true;timer();document.removeEventListener("visibilitychange",load);};
  },[]);
  return <section className="drop-board" aria-label="Creator drops">
    <header><div><h2>Creator drops</h2><small>Get in-app alerts for creators you follow on this device.</small></div>
      <div className="published-actions">
        <button type="button" aria-pressed={enabled} onClick={accountId ? toggle : signIn}><BellIcon size={15}/>{enabled?"Alerts on":"Enable alerts"}</button>
        <button type="button" title="Refresh drops" aria-label="Refresh drops" disabled={busy} onClick={()=>refresh.current()}><ArrowClockwiseIcon size={15}/></button>
      </div>
    </header>
    {error ? <div className="published-state" role="status">Couldn’t verify drops. <button onClick={()=>refresh.current()}>Retry</button></div> :
      !feed ? <div role="status">Loading drops…</div> : !feed.drops.length ? <div className="published-state">No live or upcoming drops.</div> :
      [true,false].map(live=>{
        const items=feed.drops.filter(drop=>drop.live===live);
        return items.length ? <section key={String(live)}><h3>{live?"Live now":"Coming soon"}</h3>
          <div className="drop-grid">{items.map(drop=><DropCard key={drop.partnerId} drop={drop} now={now} open={open}/>)}</div></section> : null;
      })}
  </section>;
}
