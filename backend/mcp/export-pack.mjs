import { readFileSync, writeFileSync } from "node:fs";
const source = JSON.parse(readFileSync(process.argv[2], "utf8"));
const {version,minecraft,loader,java,defaults,editions} = source;
const {name,mods} = editions.find(e=>e.id==="delightfully-optimized");
const data = {name, version, minecraft, fabricLoader:loader, java,
  renderDistanceChunks:defaults.renderDistance, simulationDistanceChunks:defaults.simulationDistance,
  mods:mods.map(({name,version})=>({name,version}))};
writeFileSync(new URL("./pack.json",import.meta.url),JSON.stringify(data,null,2)+"\n");
