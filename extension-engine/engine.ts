import {newQuickJSWASMModuleFromVariant} from "quickjs-emscripten-core";
import variant from "@jitl/quickjs-singlefile-browser-release-sync";

// Only the worker imports this module. No host functions or module loader are registered.
const engine=newQuickJSWASMModuleFromVariant(variant);
const helpers=`({
  section:(label,value="")=>({kind:"section",label,value}),
  text:label=>({kind:"text",label}),
  metric:(label,value)=>({kind:"metric",label,value}),
  progress:(label,value)=>({kind:"progress",label,value}),
  button:(id,label)=>({kind:"button",id,label}),
  input:(id,label,value,action="Submit")=>({kind:"input",id,label,value,action}),
  toggle:(id,label,value)=>({kind:"toggle",id,label,value}),
  select:(id,label,value,options)=>({kind:"select",id,label,value,options}),
  row:(id,label,value,action)=>({kind:"row",id,label,value,action})
})`;

export async function run(source:string,data:string,event:{id:string;value:string|boolean}){
  const module=await engine;
  const rt=module.newRuntime();
  rt.setMemoryLimit(4*1024*1024);
  rt.setMaxStackSize(192*1024);
  const deadline=performance.now()+100;
  rt.setInterruptHandler(()=>performance.now()>deadline);
  try{
    const vm=rt.newContext();
    try{
      const code=`(function(){
        "use strict";
        const state=JSON.parse(${JSON.stringify(data)});
        const view=(function(){
          ${source}
          return render;
        })()(${helpers},state,JSON.parse(${JSON.stringify(JSON.stringify(event))}));
        return JSON.stringify({view,data:JSON.stringify(state)});
      })()`;
      const result=vm.evalCode(code,"page.js",{type:"global"});
      if(result.error){
        result.error.dispose();
        throw Error(performance.now()>=deadline?"Time limit exceeded.":"Page script failed or exceeded its memory limit.");
      }
      try{
        if(vm.typeof(result.value)!=="string")throw Error("Return a list of controls.");
        const raw=vm.getString(result.value);
        if(raw.length>32768)throw Error("Page output exceeds 32 KiB.");
        return raw;
      }finally{result.value.dispose()}
    }finally{vm.dispose()}
  }finally{rt.dispose()}
}
