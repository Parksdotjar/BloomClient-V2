// @delight {"id":"example.servers","name":"Server Book","version":"1.0.0","icon":"globe"}
import type {UI,Input,Node} from "@delight/sdk";
type Server = {address:string; favorite:boolean};
type State = {servers?:Server[]; filter?:string; error?:string};

function render(ui:UI, state:State, event:Input):Node[] {
  const servers=state.servers??=[];
  if(event.id==="add"){
    const address=String(event.value).trim().toLowerCase();
    if(!/^[a-z0-9][a-z0-9.-]*(?::[0-9]{1,5})?$/.test(address) ||
       Number(address.split(":")[1]??1)>65535 || address.endsWith(":0")){
      state.error="Enter a host such as play.example.org or host:25565.";
    }else if(servers.some(s=>s.address===address))state.error="Already in your book.";
    else if(servers.length>=20)state.error="This book holds 20 addresses.";
    else {
      servers.push({address,favorite:false});
      state.filter="All";
      state.error="";
    }
  }
  if(event.id==="filter")state.filter=String(event.value);
  if(event.id==="clear")state.error="";
  const [command,index]=event.id.split(".");
  if(command==="star"&&servers[+index])servers[+index].favorite=!servers[+index].favorite;
  if(command==="remove")servers.splice(+index,1);
  const filter=state.filter??"All";
  const nodes=[
    ui.section("Saved servers","Keep a local shortlist of addresses. No server connections are made."),
    ui.input("add","Server address","","Add server"),
  ];
  if(state.error)nodes.push(ui.text(state.error),ui.button("clear","Dismiss"));
  nodes.push(ui.select("filter","Show",filter,["All","Favorites","Manage"]));
  const visible=servers.map((s,i)=>({s,i})).filter(({s})=>filter!=="Favorites"||s.favorite);
  if(!visible.length)nodes.push(ui.text(filter==="Favorites"?"Mark a server as a favorite to see it here.":"Add an address to get started."));
  for(const {s,i} of visible){
    const manage=filter==="Manage";
    nodes.push(ui.row((manage?"remove.":"star.")+i,s.address,s.favorite?"Favorite":"Saved",
      manage?"Remove":s.favorite?"Unfavorite":"Favorite"));
  }
  nodes.push(ui.progress(servers.length+" of 20 addresses",servers.length*5));
  return nodes;
}
