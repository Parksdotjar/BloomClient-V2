import {PlayIcon} from "../launcher-icons";
import {useState} from "react";
import {Select} from "../main";
import {invoke} from "../services/invoke";
import {SegmentedControl} from "./SegmentedControl";

const routes=[
  ["GET","/v1/status","Read launcher status","See the launcher version and whether Minecraft or an install is running. Requires Live status.",{version:"1.4.2",gameRunning:true,installingContent:false}],
  ["POST","/v1/pair","Connect an app","Choose Pair app first. Send your app name in X-Delight-App. Compare the code on both screens before approving. The code alone grants no access.",{code:"A2B3C4D5"}],
  ["GET","/v1/access","Check permissions","See what this app can read and request. Check again after changing Permissions.",{status:true,instances:false,actions:[],events:[]}],
  ["GET","/v1/instances","List shared instances","Read the names, versions and loaders shared at the last permission update. Requires Instance list.",{instances:[{name:"Example",version:"1.21.1",loader:"Fabric"}]}],
  ["GET","/v1/events","Follow events","Enable individual events in Permissions. Poll every few seconds with the previous cursor in X-Delight-After. Start at 0. Only the latest 64 events are kept. A gap means some are unavailable. Times are Unix milliseconds.",{events:[{event:"gameStarted",id:1,time:1797609600000}],cursor:1,gap:false}],
  ["POST","/v1/actions/launch","Launch Minecraft","Ask to launch the selected instance. Enabled launch routines may also run.",{action:"launch",state:"pending"}],
  ["POST","/v1/actions/install","Install a mod","Request the specific verified Fabric mod chosen in Permissions.",{action:"install",state:"pending"}],
  ["POST","/v1/actions/backup","Back up a world","Request a local backup of the selected world while Minecraft is closed.",{action:"backup",state:"pending"}],
  ["POST","/v1/actions/run","Run a routine","Request one run of the chosen manual routine. Changing it requires a fresh selection.",{action:"run",state:"pending"}],
  ["GET","/v1/result","Check an action","Use the request ID from an earlier action to check its progress. Only the requesting app can read the result.",{action:"backup",state:"completed"}],
] as const;
const modes=[{value:"sample",label:"Sample"},{value:"restricted",label:"No access"},{value:"live",label:"Live status"}];
type Response={status:number;body:unknown};
export function Playground({initial,player,active}:{initial:string;player:string;active:boolean}){
  const [mode,setMode]=useState("sample");
  const [chosen,choose]=useState(initial);
  const [answer,setAnswer]=useState<Response>();
  const [busy,setBusy]=useState(false);
  const live=mode==="live";
  const [method,path,title,detail]=routes.find(r=>r[1]===(live?"/v1/status":chosen))??routes[0];
  async function send(){
    setBusy(true);
    setAnswer(undefined);
    try{setAnswer(await invoke<Response>("developer_playground",{player,mode,path}))}
    catch{setAnswer({status:0,body:live?"Check that the session is running.":"Couldn’t run this example."})}
    finally{setBusy(false)}
  }
  return <section>
    <div className="dev-row dev-wrap"><strong>Environment</strong>
      <SegmentedControl label="Test environment" fitLabels value={mode} options={modes} onChange={m=>{if(!busy){setMode(m);setAnswer(undefined)}}}/>
    </div>
    <p>{live?active?"Reads the current launcher status once. No app is paired.":"Start the local API in Overview to read current status.":mode==="sample"?"Use sample data. Actions stop at review and leave your files untouched.":"See how requests fail when an app has no permissions and pairing is closed."}</p>
    <div className="dev-panel dev-play">
      <div className="dev-row dev-wrap">
        <Select ariaLabel="Request" value={path} disabled={busy||live} options={routes.map(r=>r[1])}
          renderOption={key=>routes.find(r=>r[1]===key)?.[2]??key}
          onChange={v=>{choose(v);setAnswer(undefined)}}/>
        <button className="settings-action dev-primary" disabled={busy||(live&&!active)} onClick={()=>void send()}><PlayIcon size={15}/>{live?"Read status":"Send request"}</button>
      </div>
      <div className="dev-info"><code>{method} {path}</code><p>{detail}</p></div>
      <div className="dev-info" role="status"><strong>{answer?(live?"Live":"Simulated")+" response":"Response"}</strong>
        {answer?<><small>{answer.status?"HTTP "+answer.status:"Unavailable"}</small><pre tabIndex={0}>{JSON.stringify(answer.body,null,2)}</pre></>:<p>{busy?"Running…":"Run “"+title+"” to see the result."}</p>}
      </div>
    </div>
  </section>
}

export function Reference({test}:{test:(path:string)=>void}){
  return <div className="dev-panel">{routes.map(([method,path,title,detail,sample])=>
    <details key={path} onToggle={e=>{
        if(e.currentTarget.open)e.currentTarget.scrollIntoView({block:"nearest"});
      }}>
      <summary><span className="dev-route"><code>{method}</code><code>{path}</code><span>{title}</span></span></summary>
      <div className="dev-info"><p>{detail}</p>
        {path.includes("/actions/")&&<p>Choose a target first. Each request requires Allow once within 60 seconds.</p>}
        <pre tabIndex={0}>{JSON.stringify(sample,null,2)}</pre>
        <button className="settings-action" onClick={()=>test(path)}>Try in Playground</button>
      </div>
    </details>)}</div>
}

export type Entry={app:string;time:number;event:string;result:string;count:number};
export function Activity({entries,active}:{entries:Entry[];active:boolean}){
  const [filter,setFilter]=useState("All activity");
  const rows=entries.filter(e=>filter==="All activity"||["Unauthorized","Denied","Rejected","Blocked","Failed","Rate limited","Expired"].includes(e.result));
  return <section>
    <div className="dev-row dev-wrap"><strong>Session activity</strong>
      <SegmentedControl label="Activity filter" fitLabels value={filter} options={["All activity","Needs attention"].map(value=>({value,label:value}))} onChange={setFilter}/>
    </div>
    <p>Up to 100 recent entries. Repeated requests are grouped. Closing the session clears the log.</p>
    {rows.length?<div className="dev-panel">{rows.map((e,i)=>
      <div className="dev-row dev-record" key={i}>
        <time>{new Date(e.time).toLocaleTimeString()}</time>
        <div><strong>{e.event}</strong>{e.count>1&&<small>×{e.count}</small>}<p>{e.app}</p></div>
        <span>{e.result}</span>
      </div>)}</div>:<div className="dev-info">{!active?"Local API is off. Sample requests stay in Playground.":entries.length?"Nothing needs attention.":"No requests yet. Pair an app to see its activity."}</div>}
  </section>
}
