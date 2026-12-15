import { randomInt, randomUUID } from "node:crypto";
import { bank, eligible, offersChoice } from "./orefall-bank.mjs";

const scores = [15, 35, 55, 80, 100];
const normalize = text => text.normalize("NFD").toLowerCase().trim().replace(/^\/?minecraft:|^the /,"")
  .replaceAll("&","and").replace(/[^a-z0-9]/g,"");

function variants(title, word) {
  const result = [word];
  if (title.includes("sherd")) result.push(word.replace(/(potterysherd|sherd)$/,""));
  if (title.includes("spawn egg")) result.push(word.replace(/spawnegg$/,""));
  if (title.includes("jukebox")) result.push(word.replace(/^(musicdisc|disc)/,"").replace(/(musicdisc|disc)$/,""));
  if (title.includes("flower pot")) result.push(word.replace(/^potted/,""));
  if (title.includes("update")) result.push(word.replace(/update$/,""));
  if (title.includes("effect")) result.push(word.replace(/^potionof/,"").replace(/potion$/,""));
  if (title.includes("enchantment")) result.push(word.replace(/(iii|iv|ii|i|v|[1-5])$/,""));
  if (title.includes("temple")) result.push(word.replace(/^(a|an)(?=chest|orange|blue|diamond|iron|gold)/,""));
  if (word.endsWith("s")) result.push(word.slice(0,-1));
  return result.filter(Boolean);
}

// Edit distance with adjacent swaps. Only offer a unique nearest match.
function distance(a,b) {
  const rows = [Array.from({length:b.length+1},(_,j)=>j)];
  for (let i=1;i<=a.length;i++) {
    const row = [i];
    for (let j=1;j<=b.length;j++) {
      row.push(Math.min(rows[i-1][j]+1, row[j-1]+1, rows[i-1][j-1]+Number(a[i-1]!==b[j-1])));
      if (i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) row[j]=Math.min(row[j],rows[i-2][j-2]+1);
    }
    rows.push(row);
  }
  return rows[a.length][b.length];
}

// A shared material alone ("iron ...") isn't enough. For multiple typos,
// each part must still resemble its counterpart.
function closePhrase(guess, label) {
  const words = text => text.trim().split(/[\s_-]+/).map(normalize).filter(Boolean);
  const typed = words(guess), expected = words(label);
  if (typed.length < 2 || typed.length !== expected.length) return false;
  let edits = 0;
  for (const [i, word] of typed.entries()) {
    const target = expected[i];
    if (word === target) continue;
    const count = distance(word, target);
    if (count > 1 && (target.length < 6 || word[0] !== target[0])) return false;
    // Three missed letters in one word must be omissions, not substitutions.
    if (count > 2 && (target.length < 8 || target.length - word.length !== count)) return false;
    edits += count;
    if (edits > 3 || count > target.length * 0.4) return false;
  }
  return true;
}

export function match(question, answer) {
  const topic=question.topic ?? question.title;
  // Players can paste a full command. Only the command name is trivia input.
  const guess=topic==="Name a Minecraft command." ? answer.trim().split(/\s+/,1)[0] : answer;
  const keys = variants(topic, normalize(guess));
  // Fast exact matching before attempting bounded edit distance.
  for (const [tier, entries] of question.groups.entries()) {
    for (const raw of entries) {
      const names=raw.split("|");
      if (names.some(name=>keys.includes(normalize(name)))) return {name:names[0],tier,points:scores[tier]};
    }
  }
  let best=Infinity, suggestion=null;
  const multiword=/[\s_-]/.test(guess);
  for (const entries of question.groups) for (const entry of entries) {
    const [name,...aliases] = entry.split("|");
    for (const label of [name,...aliases]) {
      const target=normalize(label);
      for (const key of keys) {
        const phrase=multiword && key===keys[0] && /[\s_-]/.test(label);
        const limit = phrase && key.length>=9 ? 3 : key.length>=8 ? 2 : key.length>=3 ? 1 : 0;
        if (!limit || Math.abs(key.length-target.length)>limit) continue;
        const d=distance(key,target);
        if (d>limit || (phrase && d>=2 && !closePhrase(guess,label))) continue;
        if (d<best) { best=d; suggestion=name; }
        else if (d===best && name!==suggestion) suggestion=null;
      }
    }
  }
  return {suggestion};
}

function valid(body) {
  if (!body || typeof body!=="object" || Array.isArray(body)) return false;
  const keys=Object.keys(body).sort().join(",");
  if (body.action==="status") return keys==="action";
  if (body.run!==null && (typeof body.run!=="string" || body.run.length!==36)) return false;
  if (body.action==="play") return keys==="action,run";
  if (!Number.isInteger(body.index) || body.index<0 || body.index>6 || !body.run) return false;
  if (body.action==="next") return keys==="action,index,run";
  return body.action==="answer" && keys==="action,answer,index,run" &&
    typeof body.answer==="string" && body.answer.length<=80;
}

function choose(previous, generated) {
  // Three or four rounds used to draw from chest lists in the same game.
  // Pick a single eligible slot for treasure, with a chance of none at all.
  const lootRound=randomInt(3,17);
  const categories=new Set();
  // Pick the most constrained final round first. Earlier rounds have at
  // least three single-category choices even when treasure is excluded.
  let usedChoice=false;
  const deck=Array(bank.length);
  for(let i=bank.length-1;i>=0;i--){
    const row=bank[i];
    // Keep a bounded most-recent-first list in the existing private deck.
    // A new AI wording of a previous topic still counts as a repeat.
    const last=previous?.[i];
    const recent=last ? [last.topic ?? last.title,...(last.recent ?? [])] : [];
    const pool=row.filter(q=>Boolean(q.loot)===(i===lootRound) && !(usedChoice && offersChoice(q)));
    const age=q=>recent.indexOf(q.title)===-1 ? Infinity : recent.indexOf(q.title);
    const oldest=Math.max(...pool.map(age));
    // Exhaust unseen topics first. Vary the order on later cycles without
    // allowing either of the two most recent topics back into the draw.
    const fresh=pool.filter(q=>age(q)>=Math.max(2,oldest-1));
    const intro=i===0 && !last?.recent && fresh.find(q=>q.title==="Name a Minecraft command.");
    // Prefer a different kind of challenge in each slot without starving
    // the last few unseen topics in a rotation.
    const varied=fresh.filter(q=>!categories.has(q.category));
    const options=varied.length ? varied : fresh;
    const base=intro || options[randomInt(options.length)];
    categories.add(base.category);
    // A cached wording can outlive an edit to the answer families. Allow
    // re-ranking, but require the current spellings and grouping in full.
    const variants=generated.filter(q=>{
      if (q.band!==i || q.topic!==base.title || !eligible({...q,category:base.category})) return false;
      const answers=new Set(base.groups.flat());
      const ranked=q.groups.flat();
      return ranked.length===answers.size && ranked.every(raw=>answers.has(raw));
    });
    const chosen=variants.length ? variants[randomInt(variants.length)] : base;
    usedChoice ||= offersChoice(base);
    deck[i]={...chosen,loot:!!base.loot,recent:recent.filter(t=>t!==base.title).slice(0,row.length-1)};
  }
  return deck;
}

export function createOrefall(db, clock = Date.now, extras = () => []) {
  db.exec(`CREATE TABLE IF NOT EXISTS orefall_runs (
    player TEXT PRIMARY KEY REFERENCES social_users(id) ON DELETE CASCADE,
    run TEXT NOT NULL, deck TEXT NOT NULL, results TEXT NOT NULL, deadline INTEGER NOT NULL
  ) WITHOUT ROWID`);
  const read=db.prepare("SELECT * FROM orefall_runs WHERE player=?");
  const start=db.prepare(`INSERT INTO orefall_runs VALUES(?,?,?,'[]',?)
    ON CONFLICT(player) DO UPDATE SET run=excluded.run, deck=excluded.deck, results='[]', deadline=excluded.deadline`);
  const update=db.prepare("UPDATE orefall_runs SET results=?, deadline=? WHERE player=?");
  return (player, body) => {
    if (!valid(body)) return null;
    db.exec("BEGIN IMMEDIATE");
    try {
      const now=clock(), row=read.get(player);
      let run=row?.run ?? null, deadline=row?.deadline ?? 0;
      let results=row ? JSON.parse(row.results) : [];
      let deck=row ? JSON.parse(row.deck) : null;
      const index=results.length;
      const current=body.run===run && body.index===index;
      let feedback=null;
      if (body.action==="play" && body.run===run && (!row || index===7)) {
        deck=choose(deck,extras());
        run=randomUUID();
        deadline=now+25000;
        results=[];
        start.run(player,run,JSON.stringify(deck),deadline);
      } else if (deadline && (now>=deadline || (current && body.action==="answer"))) {
        const expired=now>=deadline;
        const question=deck[index];
        const hit=expired || !body.answer.trim() ? null : match(question,body.answer);
        if (hit && !hit.name) feedback=hit;
        else {
          results.push({title:question.title,tip:question.tip,...(hit ?? {name:expired?"Time up":"Passed",points:0,tier:-1})});
          deadline=0;
          update.run(JSON.stringify(results),deadline,player);
        }
      } else if (current && !deadline && body.action==="next" && index>0 && index<7) {
        deadline=now+25000;
        update.run(JSON.stringify(results),deadline,player);
      }
      db.exec("COMMIT");
      return {
        run,results,feedback,remaining:Math.max(0,deadline-now),
        prompt:deadline ? deck[results.length].title : null,
        score:results.reduce((sum,r)=>sum+r.points,0),
        // Never expose later questions, even to a client replaying a stale run.
        review:results.length===7 ? deck.map(q=>q.groups.map(group=>group.map(a=>a.split("|")[0]))) : null,
      };
    } catch (error) { db.exec("ROLLBACK"); throw error; }
  };
}
