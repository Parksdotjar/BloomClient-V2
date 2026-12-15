// One private SQLite file per service, with one writer. No cookies, bearer tokens,
// prompts, player settings, instance names or live device handles are persisted.
import { DatabaseSync } from "node:sqlite";

export function grantDatabase(path,now=Date.now) {
 const db=new DatabaseSync(path);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS grants(id TEXT PRIMARY KEY, expires INTEGER NOT NULL, data TEXT NOT NULL)");
 const write=db.prepare("INSERT OR REPLACE INTO grants VALUES(?,?,?)");
 const remove=db.prepare("DELETE FROM grants WHERE id=?");
 const expire=db.prepare("DELETE FROM grants WHERE expires<=?");
 expire.run(now());
 const timer=setInterval(()=>expire.run(now()),60000);
 timer.unref();
 return {
   load:()=>db.prepare("SELECT data FROM grants WHERE expires>?").all(now()).map(r=>JSON.parse(r.data)),
   save(g){
     const {id,account,player,name,owner,client,created,acceptedAt,expires,accessUntil,accessHash,refreshHash,
       spent,policy,mode,canFull,lastUsed,operations,history}=g;
     write.run(id,expires,JSON.stringify({id,account,player,name,owner,client,created,acceptedAt,expires,
       accessUntil,accessHash,refreshHash,spent,policy,mode,canFull,lastUsed,operations,history}));
   },
   remove:id=>remove.run(id),
   close(){clearInterval(timer);db.close()},
 };
}
