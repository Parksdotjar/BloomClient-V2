import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixture.mjs";
import {sync,reads} from "./reads.mjs";
export const sample={library:[{name:"Meadow",minecraft:"1.21.1",loader:"Fabric",memoryMiB:4096}],theme:"oled",accent:"#112233"};
test("visible instance projection, deny unknown device, unknown fields and stale reads",async()=>{
 const {auth,grant,device,token,advance}=fixture();
 const calls={};
 reads({registerTool:(name,_,fn)=>calls[name]=fn},device,grant);
 assert.ok((await calls.delight_get_instance()).isError);
 assert.throws(()=>sync(auth,device,'x'.repeat(43),sample));
 for(const extra of [{path:"hidden"},{token:"fake"},{accent:"bad"},{loader:"username"},{minecraft:"arbitrary"}])assert.throws(()=>sync(auth,device,token,{...sample,...extra}));
 sync(auth,device,token,sample);
 assert.deepEqual((await calls.delight_get_settings()).structuredContent,{theme:"oled",accent:"#112233"});
 assert.deepEqual((await calls.delight_get_instance()).structuredContent,{name:"Meadow",minecraft:"1.21.1",loader:"Fabric",memoryMiB:4096});
 advance(15001);assert.ok((await calls.delight_get_instance()).isError);
});
