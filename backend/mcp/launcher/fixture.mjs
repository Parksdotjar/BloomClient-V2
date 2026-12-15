import {oauth,secret,digest} from "./oauth.mjs";
import {devices} from "./devices.mjs";
export function fixture(canFull=false) {
 let now=0;
 const auth=oauth(()=>now);
 const grant={player:"player",account:"one",id:secret(),policy:5,mode:"ask",canFull,created:now,acceptedAt:now};
 const bearer=secret();
 grant.accessHash=digest(bearer); grant.accessUntil=auth.now()+3600000;
 auth.grants.add(grant,3600000,grant.id);
 const device=devices(auth),{token}=device.connect({player:"player",deviceId:"this"});
 return {auth,grant,device,token,bearer,advance:ms=>{now+=ms}};
}
