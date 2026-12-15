// Only combine names already in the question. Never strip arbitrary prefixes
// from a player's guess — e.g. acacia must actually be valid in this location.
const dye = /^(?:White|Orange|Magenta|Light Blue|Yellow|Lime|Pink|Gray|Light Gray|Cyan|Purple|Blue|Brown|Green|Red|Black) (Wool|Carpet|Bed|Banner|Wall Banner|Candle(?: Cake)?|Cushion|Dye|Shulker Box|Concrete(?: Powder)?|Glazed Terracotta|Terracotta|Stained Glass(?: Pane)?|Bundle|Harness|Tulip)$/i;
const timber = /^(Stripped )?(?:Oak|Spruce|Birch|Jungle|Acacia|Dark Oak|Pale Oak|Mangrove|Cherry|Bamboo|Poplar|Crimson|Warped) (Log|Wood|Stem|Hyphae|Planks|Sapling|Slab|Stairs|Button|Pressure Plate|Fence|Fence Gate|Door|Trapdoor|Sign|Hanging Sign|Shelf|Boat(?: with Chest)?|Chest Boat)$/i;
const gear = /^(?:Wooden|Stone|Iron|Golden|Gold|Diamond|Netherite|Copper|Leather|Chainmail) (Sword|Axe|Shovel|Hoe|Pickaxe|Spear|Helmet|Chestplate|Boots|Leggings|Horse Armor|Nautilus Armor)$/i;
const copper = /^(?:Waxed )?(?:Exposed |Weathered |Oxidized )?((?:Cut |Chiseled )?Copper(?: .+)?|Lightning Rod)$/i;
const apparel = new Map([["Leather Cap", "Helmet"], ["Leather Tunic", "Chestplate"], ["Leather Pants", "Leggings"]]);

export function family(label, category) {
  // Commands ask for actual identifiers, including individual particle IDs.
  if (category === "commands") return label;
  const name = label.trim().replace(/_/g, " ").replace(/\s+/g, " ");
  if (/^(?:(?:Oak|Spruce|Birch|Jungle|Acacia|Dark Oak|Pale Oak|Mangrove|Cherry|(?:Orange |Red |Yellow )?Poplar|(?:Flowering )?Azalea) )?(?:Leaf|Leaves)$/i.test(name)) return "Leaves";
  // Shape can be relevant (a slab vs a stair), but its finish isn't.
  if (/ (Slab|Stairs|Wall)$/i.test(name)) return name.slice(name.lastIndexOf(" ") + 1);
  if (/^(?:Waxed )?Block of Copper$/i.test(name)) return "Block of Copper";
  if (/^(?:Oak |Bamboo )?(?:Raft|Boat)(?: with Chest)?$/i.test(name)) return name.endsWith("Chest") ? "Boat with Chest" : "Boat";
  if (/^.+ Spawn Egg$/i.test(name)) return "Spawn Egg";
  if (/^(?:Ochre|Verdant|Pearlescent) Froglight$/i.test(name)) return "Froglight";
  if (/ Wall (?:Head|Skull|Sign|Hanging Sign|Fan|Torch)$/i.test(name)) return family(name.replace(/ Wall /i, " "), category);
  if (/^(?:Dragon|Zombie|Player|Piglin|Creeper|Wither Skeleton|Skeleton) (?:Skull|Head)$/i.test(name)) return "Mob Head";
  if (/^Wall Torch$/i.test(name)) return "Torch";
  if (/^Cake with .*Candle$/i.test(name)) return "Cake with Candle";
  if (/^(?:Small|Medium|Large) Amethyst Bud$/i.test(name)) return "Amethyst Bud";
  if (/^Music Disc .+/i.test(name)) return "Music Disc";
  if (/^.+ Map$/i.test(name) && !/^(?:Empty|Filled) Map$/i.test(name)) return "Explorer Map";
  if (/^(?:Cave|Void) Air$/i.test(name)) return "Air";
  if (/^(?:Chain|Repeating) Command Block$/i.test(name)) return "Command Block";
  if (/^(?:Stone|Polished Blackstone) (?:Button|Pressure Plate)$/i.test(name)) return name.endsWith("Button") ? "Button" : "Pressure Plate";
  if (/^(?:Light|Heavy) Weighted Pressure Plate$/i.test(name)) return "Weighted Pressure Plate";
  if (/^(?:Short|Tall) Grass$/i.test(name)) return "Grass";
  if (/^(?:Tall )?Seagrass$/i.test(name)) return "Seagrass";
  if (/^Large Fern$/i.test(name)) return "Fern";
  if (/^Flowering Azalea$/i.test(name)) return "Azalea";
  if (/^Red Sand$/i.test(name)) return "Sand";
  if (/^Potted /i.test(name)) return "Flower Pot";
  const color = name.match(dye);
  if (color) return color[1];
  const wood = name.match(timber);
  if (wood) return (wood[1] ?? "") + wood[2];
  const equipment = name.match(gear);
  if (equipment) return equipment[1];
  if (apparel.has(name)) return apparel.get(name);
  const metal = name.match(copper);
  if (metal) return metal[1] === "Copper" || metal[1] === "Copper Block" ? "Block of Copper" : metal[1];
  if (/^Deepslate .* Ore$/i.test(name)) return name.slice("Deepslate ".length);
  if (/^(?:Chipped|Damaged) Anvil$/i.test(name)) return "Anvil";
  if (/^(?:Blue|Brown) Egg$/i.test(name)) return "Egg";
  if (/^Arrow of /i.test(name)) return "Tipped Arrow";
  if (/^Hotbar Slot \d$/i.test(name)) return "Hotbar Slot";
  if (/^(?:Open|Closed) Eyeblossom$/i.test(name)) return "Eyeblossom";
  if (/^(?:Short|Tall) Dry Grass$/i.test(name)) return "Dry Grass";
  if (/^Infested /i.test(name)) return "Infested Block";
  if (/^(?:Cracked|Mossy|Chiseled) (?:Stone Bricks|Cobblestone.*|Deepslate Bricks|Polished Blackstone Bricks)$/i.test(name)) return name.slice(name.indexOf(" ") + 1);
  if (/^(?:Dead )?(?:Brain|Fire|Tube|Bubble|Horn) Coral/i.test(name)) return name.slice(name.search(/Coral/i));
  if (/ Armor Trim(?: Smithing Template)?$/i.test(name)) return "Armor Trim";
  if (/ Pottery Sherd$/i.test(name)) return "Pottery Sherd";
  if (/ Banner Pattern$/i.test(name)) return "Banner Pattern";
  return name;
}

// The most familiar qualifying example sets the score for its whole family.
// Keep a specific label if only one example fits (e.g. crafting with iron).
export function groupAnswers(question) {
  const buckets = new Map();
  for (const [tier, entries] of question.groups.entries()) {
    for (const raw of entries) {
      const [name, ...aliases] = raw.split("|");
      const key = family(name, question.category);
      if (!buckets.has(key)) buckets.set(key, { tier, names: [], accepted: new Set() });
      const bucket = buckets.get(key);
      bucket.names.push(name);
      for (const label of [name, ...aliases]) {
        bucket.accepted.add(label);
        if (key === "Leaves" && /leaves$/i.test(label)) bucket.accepted.add(label.replace(/leaves$/i, "Leaf"));
      }
    }
  }
  const groups = question.groups.map(() => []);
  for (const [key, { tier, names, accepted }] of buckets) {
    const label = names.length > 1 || key === "Leaves" || key === "Wool" ? key : names[0];
    if (key === "Leaves") accepted.add("Leaf");
    accepted.delete(label);
    groups[tier].push([label, ...accepted].join("|"));
  }
  return { ...question, groups };
}
