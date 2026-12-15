import { readProviderJson } from "../provider-response.mjs";
import { eligible } from "../social/orefall-bank.mjs";
import { MODEL } from "./provider.mjs";

export const ceilings = { input: 2400, output: 1300 };

// No player identity, guesses, or free-form client content goes to the provider.
export async function generateOrefall(key, topics, request = fetch) {
  const choices=topics.map(t=>t.groups.flat().map((a,i)=>i+" "+a.split("|")[0]));
  const payload={
    model:MODEL, reasoning:{effort:"low"},
    instructions:[
      "Write one quick Minecraft Java 26.4 trivia prompt per topic in input order.",
      "Ask for ONE example in ONE sentence, 12 to 80 characters. Use recognizable situations and precise rules, like 'What can fuel a furnace besides coal?'",
      "Vary the openings. Keep the exact category and scope. Every listed answer must fit, including obscure exceptions.",
      "No story setup, follow-up, second category, hints, spoilers, lists, formatting or links. End with a period or question mark.",
      "Rank the answers by how likely players are to think of them. Put the obvious answers first and surprising lateral choices last.",
      "Return five nonempty groups of integer IDs per topic. Use every supplied ID for that topic exactly once.",
    ].join(" "),
    input:JSON.stringify(topics.map((topic,i)=>({topic:topic.title,answers:choices[i]}))),
    text:{format:{type:"json_schema",name:"orefall",strict:true,schema:{
      type:"object",additionalProperties:false,required:["questions"],properties:{
        questions:{type:"array",items:{type:"object",additionalProperties:false,required:["title","groups"],properties:{
          title:{type:"string"},groups:{type:"array",items:{type:"array",items:{type:"integer"}}}
        }}}
      }
    }}}
  };
  const post=async (suffix,body)=>{
    const response=await request("https://api.openai.com/v1/responses"+suffix,{
      method:"POST",redirect:"error",signal:AbortSignal.timeout(25000),
      headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),
    });
    if (!response.ok) throw Error("generation unavailable");
    return readProviderJson(response,128*1024);
  };
  const {input_tokens:count}=await post("/input_tokens",payload);
  if (!Number.isSafeInteger(count) || count<1 || count>ceilings.input) throw Error("input limit");
  const result=await post("",{...payload,max_output_tokens:ceilings.output,store:false,service_tier:"default",truncation:"disabled"});
  const {input_tokens:input,output_tokens:output}=result.usage??{};
  if (![input,output].every(n=>Number.isSafeInteger(n)&&n>=0)) throw Error("missing usage");
  const batch=[];
  if (result.status==="completed") {
    const message=result.output.find(o=>o.type==="message")?.content?.find(c=>c.type==="output_text");
    const questions=JSON.parse(message.text).questions;
    if (!Array.isArray(questions) || questions.length!==topics.length) throw Error("invalid batch");
    for (const [band,q] of questions.entries()) {
      if (typeof q?.title!=="string" || !/^[A-Za-z][a-zA-Z0-9 ,'’&–-]{10,78}[.?]$/.test(q.title) ||
          /\b(or|also|then|two|both)\b/i.test(q.title)) continue;
      if (!Array.isArray(q.groups) || q.groups.length!==5 || !q.groups.every(g=>Array.isArray(g)&&g.length)) continue;
      const correct=topics[band].groups.flat();
      const ids=q.groups.flat();
      if (ids.length!==correct.length || new Set(ids).size!==correct.length ||
          !ids.every(n=>Number.isInteger(n) && n>=0 && n<correct.length)) continue;
      const next={band:topics[band].band??band,topic:topics[band].title,title:q.title,groups:q.groups.map(g=>g.map(n=>correct[n]))};
      if (eligible({...next,category:topics[band].category})) batch.push(next);
    }
  }
  return {batch,input,output};
}
