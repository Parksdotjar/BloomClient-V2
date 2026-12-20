import {run} from "./engine";
self.onmessage=async ({data:{source,data,event}})=>{
  try{self.postMessage({raw:await run(source,data,event)})}
  catch(e){self.postMessage({error:e instanceof Error && e.message.startsWith("Time limit")?"Time limit exceeded.":"Page script failed or exceeded its limits."})}
};
