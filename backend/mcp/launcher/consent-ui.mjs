import {readFileSync} from "node:fs";

const paths = {
  link:"M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 0 0-5.7-5.7L12 6m2 5a4 4 0 0 0-6-.5l-4 4a4 4 0 0 0 5.7 5.7L12 18",
  ask:"M20 15a3 3 0 0 1-3 3H9l-5 4V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3ZM8 9h8m-8 4h5",
  bolt:"M14 2 4 14h7l-1 8 10-12h-7Z",
  library:"m3 7 9-5 9 5-9 5Zm0 5 9 5 9-5M3 17l9 5 9-5",
  copy:"M7 7V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3M4 7h11q2 0 2 2v11q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z",
  clock:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  check:"m5 12 5 5L20 7",
  arrow:"M5 12h14m-6-6 6 6-6 6",
};
export const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
// Fixed, packaged assets only. No logo fetches from the consent page.
const chatgpt = readFileSync(new URL("./marks/chatgpt.svg", import.meta.url), "base64");
const delight = readFileSync(new URL("./marks/delight.png", import.meta.url), "base64");
export const branding = '<header aria-hidden="true">'+
  '<span><img class="chatgpt" alt="" src="data:image/svg+xml;base64,'+chatgpt+'"></span>'+
  icon("link")+
  '<span><img class="delight" alt="" src="data:image/png;base64,'+delight+'"></span></header>';
export const styles = `
*{box-sizing:border-box}
body{margin:0;background:#090909;color:#f6f6f6;font:14px/1.48 "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;display:grid;min-height:100svh;place-items:center;padding:24px 14px;color-scheme:dark}
main{width:min(100%,532px);min-width:0;background:#131313;border:1px solid #2b2b2b;border-radius:22px;--pad:30px;padding:var(--pad)}
header,footer,label,.agreement,.choice span,button,.identity{display:flex;align-items:center}
header,.identity,.choice span,button{justify-content:center}
header{gap:12px;color:#858585}
header span{width:46px;height:46px;display:grid;place-items:center;place-content:center;overflow:hidden;background:#252525;border:1px solid #383838;border-radius:14px;color:#fff}
header span:last-child{background:#fafafa;color:#111}
svg{width:17px;height:17px;flex:none}
/* The official SVG includes transparent space on each side. */
header .chatgpt{width:56px;height:56px}
header .delight{width:36px;height:36px;filter:brightness(0)}
h1{font-size:23px;line-height:1.25;letter-spacing:-.7px;font-weight:600;margin:17px 0 7px;text-align:center;text-wrap:balance}
p,small{color:#aaa;font-size:13px;margin:0;text-wrap:pretty;overflow-wrap:anywhere}
main>p{text-align:center;margin:12px auto}
strong,b,a{color:#ececec;font-weight:550;overflow-wrap:anywhere}
a{text-decoration:none}
a:hover{color:white}
.identity{gap:6px 16px;flex-wrap:wrap;margin:0 0 24px}
.identity span{min-width:0}
.identity strong{margin-left:4px}
form{margin:0}
.choice{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:#090909;border:1px solid #292929;border-radius:13px}
.choice label,.agreement label{position:relative}
.choice span{position:relative;width:100%;gap:8px;color:#b0b0b0;height:36px;border-radius:9px;font-weight:550;transition:background .15s,color .15s}
.choice label:hover span{color:white}
.choice input,.agreement input{margin:0;opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
.choice input:checked+span{color:white;background:#2b2b2b}
label,button{cursor:pointer}
.explain{margin:10px 2px 18px;color:#bdbdbd}
form:has([value=ask]:checked) .full,form:has([value=full]:checked) .ask{display:none}
section,.options{border:1px solid #303030;border-radius:14px;background:#101010;margin:14px 0;padding:16px}
h2{font-size:15px;margin:0 0 6px;overflow-wrap:anywhere}
.options{padding:0;overflow:hidden}
.row{display:flex;align-items:flex-start;gap:14px;padding:15px 16px}
.row>svg{margin-top:2px}
.row+ .row{border-top:1px solid #2a2a2a}
.row>svg{color:#cacaca;width:19px;height:19px}
.row span{flex:1}
small{display:block;margin-top:2px}
.lifetime{display:flex;gap:10px;margin:18px 2px 22px;align-items:flex-start}
.lifetime svg{margin-top:2px;color:#999}
.agreement{border-top:1px solid #2c2c2c;padding-top:19px;gap:5px;flex-wrap:wrap;font-size:13px;color:#bbb}
.agreement label{gap:9px;min-height:24px}
.agreement span{display:grid;place-items:center;width:17px;height:17px;border-radius:5px;background:#1c1c1c;border:1px solid #626262;color:transparent}
.agreement span svg{width:14px;height:14px;stroke-width:3}
.agreement label:hover span{border-color:#aaa}
.agreement input:checked+span{background:#fafafa;color:#111;border-color:#fafafa}
.agreement a:last-child{margin-left:auto;color:#aaa}
footer{justify-content:flex-end;gap:10px;margin-top:20px}
button,select{background:#fafafa;color:#101010;line-height:1.2;font-family:inherit;font-size:14px;font-weight:600;border:1px solid transparent;border-radius:10px;min-height:40px;gap:8px;padding:0 21px}
button.secondary,select{background:#222;border-color:#343434;color:#eee}
button:hover{background:#ddd}
button.secondary:hover{background:#303030}
select{min-height:30px;padding:0 6px;max-width:100%}
button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible+span{outline:2px solid white;outline-offset:3px}
.actions{display:grid;grid-template-columns:1fr 1.6fr}
.safety{text-align:center;margin:17px auto 0;color:#999;font-size:12px;text-wrap:balance}
details{margin:12px 0}
summary{cursor:pointer}
@media(max-width:510px){
 body{padding:12px 8px}main{--pad:19px}h1{font-size:21px}
 .row{padding:14px 12px;gap:10px}.row>svg{display:none}
 .identity{margin-bottom:18px}.agreement a:last-child{margin-left:26px}
 .actions button{padding:0 8px}.actions{grid-template-columns:1fr 1.35fr}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
