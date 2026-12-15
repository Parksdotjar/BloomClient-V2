import { family, groupAnswers } from "./orefall-families.mjs";
import { specialties } from "./orefall-specialties.mjs";
import { expeditions } from "./orefall-expeditions.mjs";

// Java 26.4 unless stated otherwise. Each row is a difficulty band.
// A comma separates answers. A pipe joins aliases for the same answer.
function q(category, title, groups, tip) { return {category, title, groups:groups.map(g=>g.split(",")), tip}; }
function loot(title, groups, tip) { return {...q("explore", title, groups, tip), loot:true}; }
const originals = [
  [
    q("effect", "Name a Minecraft status effect.", [
      "Speed|Swiftness,Strength,Regeneration|Regen,Poison,Invisibility,Slowness",
      "Fire Resistance|Fire Res,Water Breathing,Jump Boost|Leaping,Night Vision,Instant Health|Healing,Instant Damage|Harming,Haste,Weakness",
      "Mining Fatigue,Nausea,Resistance,Blindness,Hunger,Wither,Absorption,Glowing,Levitation,Slow Falling",
      "Health Boost,Saturation,Conduit Power,Dolphin's Grace,Bad Omen,Hero of the Village,Darkness",
      "Luck,Bad Luck|Unluck,Trial Omen,Raid Omen,Wind Charged,Weaving,Oozing,Infested,Freezing,Breath of the Nautilus",
    ]),
    q("food", "Name a food that restores hunger.", [
      "Apple,Bread,Steak|Cooked Beef,Golden Apple|Gapple,Carrot,Cooked Porkchop",
      "Golden Carrot,Cooked Chicken,Baked Potato,Cake,Potato,Melon Slice|Melon,Cookie,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple",
      "Raw Porkchop|Porkchop,Raw Cod|Cod,Raw Salmon|Salmon,Cooked Cod,Cooked Salmon,Raw Beef|Beef,Raw Chicken|Chicken,Pumpkin Pie,Raw Rabbit|Rabbit,Cooked Rabbit,Raw Mutton|Mutton,Cooked Mutton,Beetroot,Sweet Berries",
      "Pufferfish,Rotten Flesh,Tropical Fish,Mushroom Stew,Rabbit Stew,Beetroot Soup,Dried Kelp",
      "Honey Bottle,Spider Eye,Chorus Fruit,Poisonous Potato,Suspicious Stew,Glow Berries",
    ]),
    q("mobs", "Name a mob with a spawn egg.", [
      "Creeper,Cow,Pig,Sheep,Zombie,Skeleton,Chicken,Enderman,Spider",
      "Cat,Wolf,Horse,Villager,Bee,Blaze,Slime,Piglin,Ghast,Fox,Warden",
      "Armadillo,Allay,Axolotl,Bat,Breeze,Camel,Cave Spider,Cod,Dolphin,Donkey,Drowned,Evoker,Frog,Goat,Guardian,Hoglin,Husk,Iron Golem,Llama,Magma Cube,Mooshroom,Ocelot,Panda,Parrot,Phantom,Piglin Brute,Pillager,Polar Bear,Pufferfish,Rabbit,Ravager,Salmon,Shulker,Squid,Stray,Strider,Tropical Fish,Turtle,Vex,Vindicator,Wandering Trader,Witch,Wither Skeleton,Zombie Villager,Zombified Piglin,Happy Ghast,Copper Golem,Nautilus",
      "Creaking,Elder Guardian,Endermite,Silverfish,Tadpole,Bogged,Zoglin,Glow Squid,Sniffer,Skeleton Horse,Frostbite,Sulfur Cube,Parched",
      "Trader Llama,Mule,Zombie Horse,Wither,Ender Dragon,Snow Golem,Camel Husk,Zombie Nautilus",
    ]),
    q("biome", "Name an Overworld biome.", [
      "Plains,Desert,Forest,Ocean,Jungle,Taiga,Swamp",
      "Birch Forest,Dark Forest,Cherry Grove,Savanna,Snowy Plains,Deep Ocean,River,Beach,Badlands|Mesa,Deep Dark,Lush Caves,Mushroom Fields|Mushroom Island",
      "Bamboo Jungle,Cold Ocean,Dripstone Caves,Flower Forest,Frozen Ocean,Frozen Peaks,Frozen River,Ice Spikes,Mangrove Swamp,Meadow,Pale Garden,Snowy Taiga,Sunflower Plains,Warm Ocean",
      "Deep Cold Ocean,Deep Frozen Ocean,Eroded Badlands,Grove,Jagged Peaks,Lukewarm Ocean,Old Growth Birch Forest,Old Growth Pine Taiga,Old Growth Spruce Taiga,Savanna Plateau,Snowy Beach,Snowy Slopes,Sparse Jungle,Stony Peaks,Ice Caves|Ice Cave,Sulfur Caves|Sulfur Cave,Dappled Forest",
      "Deep Lukewarm Ocean,Stony Shore,Windswept Forest,Windswept Gravelly Hills,Windswept Hills|Extreme Hills,Windswept Savanna,Wooded Badlands",
    ]),
    q("commands", "Name a Minecraft command.", [
      "/give,/teleport|/tp,/gamemode,/time,/weather,/kill,/summon,/help",
      "/effect,/seed,/enchant,/fill,/setblock,/spawnpoint,/locate,/setworldspawn,/clear,/difficulty,/say,/gamerule,/experience|/xp,/msg|/w|/tell",
      "/advancement,/ban,/ban-ip,/banlist,/clone,/damage,/data,/debug,/defaultgamemode,/deop,/execute,/function,/kick,/list,/loot,/me,/op,/pardon,/pardon-ip,/particle,/place,/playsound,/publish,/recipe,/reload,/scoreboard,/spectate,/stop,/tag,/team,/tellraw,/test,/title,/version,/whitelist,/worldborder",
      "/bossbar,/datapack,/schedule,/rotate,/ride,/forceload,/spreadplayers,/stopsound,/teammsg|/tm,/fetchprofile,/attribute,/fillbiome,/item,/save-all,/save-off,/save-on,/perf,/return,/unpublish",
      "/jfr,/stopwatch,/dialog,/posteffect,/swing,/compute,/waypoint,/trigger,/setidletimeout,/random,/tick,/transfer",
    ], "Aliases share a score. For example, /tp and /teleport count as the same command."),
    q("explore", "Name a structure you can find with /locate structure.", [
      "Village,Desert Pyramid|Desert Temple,Stronghold,Mineshaft|Abandoned Mineshaft,Nether Fortress|Fortress",
      "Ancient City,End City,Woodland Mansion|Mansion,Ocean Monument|Monument,Shipwreck",
      "Bastion Remnant|Bastion,Pillager Outpost|Outpost,Ruined Portal,Jungle Pyramid|Jungle Temple,Trial Chambers|Trial Chamber",
      "Swamp Hut|Witch Hut,Buried Treasure,Ocean Ruin|Ocean Ruins,Igloo",
      "Trail Ruins,Abandoned Camp,Nether Fossil",
    ]),
  ],
  [
    q("gear", "Name an enchantment you can find on a book.", [
      "Sharpness,Mending,Unbreaking,Protection,Efficiency,Fortune,Silk Touch",
      "Fire Aspect,Infinity,Power,Looting,Knockback,Feather Falling,Smite,Thorns,Flame",
      "Aqua Affinity,Bane of Arthropods,Blast Protection,Channeling,Depth Strider,Fire Protection,Frost Walker,Loyalty,Punch,Respiration,Riptide,Multishot",
      "Curse of Binding|Binding,Curse of Vanishing|Vanishing,Impaling,Luck of the Sea,Lure,Piercing,Projectile Protection,Quick Charge,Sweeping Edge",
      "Breach,Density,Soul Speed,Swift Sneak,Wind Burst,Lunge",
    ]),
    q("trade", "Name a villager profession or the block that gives it to them.", [
      "Farmer,Librarian,Cleric,Composter,Lectern",
      "Armorer|Armourer,Toolsmith,Weaponsmith,Fletcher,Blast Furnace,Brewing Stand",
      "Butcher,Cartographer,Fisherman,Smithing Table,Fletching Table,Barrel,Grindstone",
      "Leatherworker,Shepherd,Smoker,Cartography Table,Loom",
      "Mason|Stone Mason,Cauldron,Stonecutter",
    ]),
    q("recipe", "What can you craft directly with iron ingots?", [
      "Iron Sword,Iron Pickaxe,Iron Axe,Bucket,Iron Helmet,Iron Chestplate,Iron Boots,Iron Leggings",
      "Iron Shovel,Iron Hoe,Shield,Anvil,Block of Iron|Iron Block,Iron Nugget,Iron Door,Shears,Hopper",
      "Iron Bars,Piston,Iron Trapdoor,Rail|Rails,Minecart,Flint and Steel,Cauldron,Blast Furnace",
      "Iron Chain|Chain,Tripwire Hook,Activator Rail,Detector Rail,Crossbow,Stonecutter,Compass,Iron Spear",
      "Heavy Weighted Pressure Plate,Smithing Table,Lodestone,Crafter,Saddle",
    ]),
    q("history", "Name a Java update from 1.4 through 26.4.", [
      "Nether Update|Nether,Caves & Cliffs|Caves and Cliffs Part I|Caves and Cliffs Part II|Caves and Cliffs Part 1|Caves and Cliffs Part 2,Village & Pillage,The Wild Update|Wild,Deep Freeze",
      "Tricky Trials,Update Aquatic|Aquatic,Trails & Tales,Buzzy Bees,Combat Update|Combat,Chase the Skies,The Copper Age|Copper Age,Mounts of Mayhem",
      "Redstone Update|Redstone,Pretty Scary Update|Pretty Scary,Update That Changed the World|That Changed the World,Horse Update|Horse,Spring to Life,Tiny Takeover,Chaos Cubed,Wilderness Bound",
      "The Garden Awakens,Frostburn Update|Frostburn,World of Color Update|World of Color",
      "Exploration Update|Exploration,Bountiful Update|Bountiful,Bundles of Bravery",
    ]),
  ],
  [
    q("world", "What can you put in a flower pot?", [
      "Poppy,Dandelion,Cactus,Oak Sapling",
      "Red Tulip,Blue Orchid,Brown Mushroom,Red Mushroom,Fern,Bamboo,Spruce Sapling",
      "Birch Sapling,Jungle Sapling,Acacia Sapling,Cherry Sapling,Dark Oak Sapling,Allium,Azure Bluet,Orange Tulip,White Tulip,Pink Tulip,Oxeye Daisy,Cornflower,Lily of the Valley,Crimson Fungus,Warped Fungus",
      "Azalea,Flowering Azalea,Mangrove Propagule,Torchflower,Wither Rose,Dead Bush",
      "Open Eyeblossom,Closed Eyeblossom,Warped Roots,Crimson Roots,Pale Oak Sapling,Golden Dandelion,Poplar Sapling",
    ]),
    q("music", "Name a music disc you can play in a jukebox.", [
      "Cat,13,Pigstep,Otherside",
      "11,5,Stal,Mellohi,Blocks",
      "Chirp,Far,Mall,Wait|Where Are We Now,Ward,Strad",
      "Creator,Lava Chicken,Relic,Precipice",
      "Flurry,Tears,Bounce,Creator (Music Box)|Music Box",
    ]),
    q("drops", "What can you catch while fishing?", [
      "Raw Cod|Cod,Raw Salmon|Salmon,Pufferfish,Enchanted Book",
      "Bow,Fishing Rod|Rod,Tropical Fish,Name Tag,Saddle",
      "Bone|Bones,Leather,Rotten Flesh,Stick,String",
      "Leather Boots,Lily Pad,Tripwire Hook,Ink Sac,Bowl",
      "Water Bottle|Bottle of Water,Bamboo,Nautilus Shell",
    ]),
    q("recipe", "What can you craft with redstone dust or Nether quartz directly in the grid?", [
      "Redstone Torch,Block of Redstone|Redstone Block,Piston,Observer,Redstone Repeater|Repeater,Redstone Comparator|Comparator",
      "Dispenser,Dropper,Redstone Lamp,Compass,Clock,Block of Quartz|Quartz Block,Note Block",
      "Powered Rail,Copper Bulb,Weathered Copper Bulb,Oxidized Copper Bulb,Waxed Exposed Copper Bulb",
      "Daylight Detector,Detector Rail,Target|Target Block,Crafter,Exposed Copper Bulb,Waxed Copper Bulb",
      "Granite,Diorite,Waxed Oxidized Copper Bulb,Waxed Weathered Copper Bulb",
    ]),
    q("mobs", "Name a mob you can breed.", [
      "Cow,Pig,Chicken,Sheep,Horse,Wolf,Cat",
      "Rabbit,Donkey,Bee,Goat,Turtle,Fox,Villager",
      "Mooshroom|Mushroom Cow,Axolotl,Panda,Llama,Camel",
      "Frog,Hoglin,Strider,Ocelot,Nautilus",
      "Sniffer,Armadillo,Trader Llama",
    ]),
  ],
  [
    loot("What block or loot could you find in a desert temple? Older Java versions count.", [
      "TNT|Dynamite,Sandstone,Diamond|Diamonds,Chest,Sand,Gold Ingot|Gold",
      "Stone Pressure Plate|Pressure Plate,Rotten Flesh,Iron Ingot|Iron,Emerald|Emeralds,Bone|Bones,String,Golden Apple|Gapple,Saddle",
      "Diamond Horse Armor|Diamond Horse Armour,Enchanted Book,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple,Golden Horse Armor|Gold Horse Armor|Golden Horse Armour,Gunpowder,Iron Horse Armor|Iron Horse Armour,Spider Eye,Sandstone Stairs,Orange Terracotta|Orange Stained Clay|Orange Clay,Blue Terracotta|Blue Stained Clay|Blue Clay,Suspicious Sand",
      "Chiseled Sandstone,Sandstone Slab,Cut Sandstone,Dune Armor Trim|Dune|Dune Trim|Dune Armor Trim Smithing Template,Archer Pottery Sherd|Archer|Archer Sherd,Miner Pottery Sherd|Miner|Miner Sherd,Leather",
      "Orange Wool,Blue Wool,Prize Pottery Sherd|Prize|Prize Sherd,Skull Pottery Sherd|Skull|Skull Sherd,Copper Horse Armor|Copper Horse Armour",
    ], "Before Java 1.8, orange and blue wool decorated the temple. Terracotta replaced both colors."),
    loot("Name something you can loot from a shipwreck.", [
      "Buried Treasure Map|Treasure Map,Iron Ingot|Iron,Gold Ingot|Gold,Diamond|Diamonds,Emerald|Emeralds",
      "Paper,Potato,Carrot,Wheat,Coal,Book,Compass,Rotten Flesh",
      "Feather,Empty Map|Map,Gunpowder,Leather Tunic,Suspicious Stew,TNT|Dynamite,Gold Nugget,Iron Nugget,Lapis Lazuli|Lapis",
      "Poisonous Potato,Leather Pants,Leather Cap,Leather Boots,Moss Block,Clock,Golden Nautilus Armor|Gold Nautilus Armor,Iron Nautilus Armor",
      "Pumpkin,Bamboo,Bottle o' Enchanting|Experience Bottle|XP Bottle|Bottle of Enchanting,Coast Armor Trim|Coast|Coast Trim|Coast Armor Trim Smithing Template,Copper Nautilus Armor,Diamond Nautilus Armor",
    ]),
    loot("Name something you could find in a ruined portal chest.", [
      "Obsidian,Flint and Steel,Gold Ingot|Gold,Golden Apple|Gapple",
      "Fire Charge,Golden Sword,Golden Boots,Golden Pickaxe,Flint,Gold Nugget",
      "Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple,Block of Gold|Gold Block,Golden Axe,Golden Carrot,Golden Chestplate,Golden Helmet,Golden Leggings,Golden Shovel",
      "Golden Horse Armor|Gold Horse Armor|Golden Horse Armour,Glistering Melon Slice,Clock,Golden Hoe",
      "Lodestone,Bell,Light Weighted Pressure Plate,Iron Nugget",
    ]),
    loot("What can you find in a jungle temple?", [
      "Cobblestone,Mossy Cobblestone,Arrow,Diamond|Diamonds,Chest,Dispenser",
      "Lever,Sticky Piston,Tripwire Hook,Gold Ingot|Gold,Iron Ingot|Iron,Redstone Dust|Redstone,String",
      "Bone|Bones,Diamond Horse Armor|Diamond Horse Armour,Emerald|Emeralds,Enchanted Book,Iron Horse Armor|Iron Horse Armour,Rotten Flesh",
      "Vines,Cobblestone Stairs,Chiseled Stone Bricks,Golden Horse Armor|Gold Horse Armor|Golden Horse Armour,Leather",
      "Bamboo,Redstone Repeater|Repeater,Wild Armor Trim|Wild|Wild Trim|Wild Armor Trim Smithing Template,Copper Horse Armor|Copper Horse Armour",
    ]),
    q("mobs", "Name a mob that can breathe underwater.", [
      "Cod,Salmon,Squid,Tropical Fish,Axolotl,Drowned",
      "Pufferfish,Frog,Turtle,Guardian,Glow Squid,Elder Guardian,Tadpole",
      "Skeleton,Skeleton Horse,Wither,Zombie,Zombified Piglin|Zombie Pigman",
      "Husk,Parched,Bogged,Zombie Villager,Nautilus,Zombie Nautilus,Wither Skeleton,Stray",
      "Copper Golem,Zombie Horse,Phantom,Camel Husk,Zoglin,Frostbite",
    ], "Copper golems can stay submerged indefinitely."),
  ],
  [
    q("world", "Which block can an Enderman pick up?", [
      "Grass Block|Grass,Dirt,Sand,Gravel",
      "TNT,Pumpkin,Red Sand,Cactus,Melon|Melon Block,Podzol",
      "Clay|Clay Block,Coarse Dirt,Mycelium,Poppy,Dandelion,Red Mushroom,Brown Mushroom,Carved Pumpkin,Rooted Dirt,Moss Block",
      "Mud,Blue Orchid,Allium,Azure Bluet,Red Tulip,Orange Tulip,White Tulip,Pink Tulip,Oxeye Daisy,Cornflower,Lily of the Valley,Wither Rose,Crimson Fungus,Warped Fungus",
      "Muddy Mangrove Roots,Pale Moss Block,Crimson Nylium,Warped Nylium,Crimson Roots,Warped Roots,Open Eyeblossom,Closed Eyeblossom,Torchflower,Cactus Flower,Golden Dandelion",
    ], "Even muddy mangrove roots count. They belong to the dirt group that Endermen can pick up."),
    q("trade", "What item will a piglin admire?", [
      "Gold Ingot|Gold,Block of Gold|Gold Block,Golden Apple|Gapple",
      "Golden Sword|Gold Sword,Golden Boots|Gold Boots,Golden Helmet|Gold Helmet,Golden Carrot,Gold Ore",
      "Golden Chestplate|Gold Chestplate,Golden Leggings|Gold Leggings,Golden Axe|Gold Axe,Golden Pickaxe|Gold Pickaxe,Golden Shovel|Gold Shovel,Golden Hoe|Gold Hoe,Enchanted Golden Apple|God Apple|Notch Apple",
      "Raw Gold,Block of Raw Gold|Raw Gold Block,Nether Gold Ore,Deepslate Gold Ore,Gilded Blackstone,Golden Horse Armor|Gold Horse Armor,Golden Spear|Gold Spear",
      "Bell,Clock,Light Weighted Pressure Plate|Gold Pressure Plate,Glistering Melon Slice|Glistering Melon,Golden Dandelion,Golden Nautilus Armor|Gold Nautilus Armor",
    ], "A bell gets a piglin's attention, too. Only gold ingots buy you a barter."),
    loot("What can you find in a mineshaft chest minecart?", [
      "Rail|Rails,Torch,Coal,Bread",
      "Iron Ingot|Iron,Gold Ingot|Gold,Diamond|Diamonds,Golden Apple|Gapple,Redstone Dust|Redstone",
      "Enchanted Book,Iron Pickaxe,Lapis Lazuli|Lapis,Melon Seeds,Powered Rail,Pumpkin Seeds",
      "Glow Berries,Name Tag,Activator Rail",
      "Beetroot Seeds,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple,Detector Rail,Music Disc Bounce|Bounce",
    ]),
    loot("What can you find in a stronghold chest?", [
      "Ender Pearl,Book,Enchanted Book,Iron Ingot|Iron,Diamond|Diamonds",
      "Apple,Bread,Paper,Gold Ingot|Gold,Iron Sword",
      "Diamond Horse Armor|Diamond Horse Armour,Golden Apple|Gapple,Iron Boots,Iron Chestplate,Iron Helmet,Iron Leggings,Iron Pickaxe,Redstone Dust|Redstone,Coal",
      "Iron Horse Armor|Iron Horse Armour,Golden Horse Armor|Gold Horse Armor|Golden Horse Armour,Compass,Leather",
      "Music Disc Otherside|Otherside,Eye Armor Trim|Eye|Eye Trim|Eye Armor Trim Smithing Template,Empty Map|Map,Copper Horse Armor|Copper Horse Armour",
    ]),
    loot("Name an item from a dungeon chest.", [
      "Enchanted Book,Name Tag,Rotten Flesh,Bone|Bones",
      "Iron Ingot|Iron,String,Bread,Gunpowder,Golden Apple|Gapple",
      "Coal,Diamond Horse Armor|Diamond Horse Armour,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple,Gold Ingot|Gold,Iron Horse Armor|Iron Horse Armour,Music Disc 13|13,Wheat",
      "Pumpkin Seeds,Bucket,Redstone Dust|Redstone,Melon Seeds,Music Disc Cat|Cat,Leather",
      "Beetroot Seeds,Music Disc Otherside|Otherside,Golden Horse Armor|Gold Horse Armor|Golden Horse Armour,Copper Horse Armor|Copper Horse Armour",
    ]),
    q("mobs", "Which mob is immune to the Poison effect?", [
      "Zombie,Skeleton,Spider,Cave Spider",
      "Wither,Wither Skeleton,Drowned,Husk,Zombie Villager",
      "Skeleton Horse,Zombified Piglin|Zombie Pigman",
      "Phantom,Bogged,Stray,Zoglin,Zombie Horse",
      "Nautilus,Camel Husk,Zombie Nautilus,Frostbite,Parched",
    ], "The nautilus is immune even before it becomes undead."),
    q("mobs", "Name a mob that is immune to freezing.", [
      "Snow Golem|Snowman,Polar Bear,Stray,Frostbite",
      "Zombie,Skeleton,Wither,Drowned",
      "Wither Skeleton,Zombie Villager,Zombified Piglin|Zombie Pigman",
      "Phantom,Husk,Bogged,Zoglin,Parched",
      "Camel Husk,Zombie Nautilus,Skeleton Horse,Zombie Horse",
    ]),
  ],
  [
    loot("Name an item from an ancient city chest.", [
      "Echo Shard,Enchanted Book,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple,Sculk,Silence Armor Trim|Silence|Silence Trim|Silence Armor Trim Smithing Template",
      "Diamond Leggings,Sculk Sensor,Sculk Catalyst,Ward Armor Trim|Ward|Ward Trim|Ward Armor Trim Smithing Template,Disc Fragment 5|Disc Fragment",
      "Amethyst Shard,Bone|Bones,Book,Coal,Diamond Horse Armor|Diamond Horse Armour,Bottle o' Enchanting|Experience Bottle|XP Bottle|Bottle of Enchanting,Glow Berries,Music Disc 13|13,Music Disc Otherside|Otherside,Potion of Regeneration|Regeneration Potion|Regen Potion,Soul Torch",
      "Lead,Music Disc Cat|Cat,Iron Leggings,Compass,Snowball,Packed Ice,Leather",
      "Baked Potato,Golden Carrot,Suspicious Stew,Diamond Hoe,Candle,Chiseled Soulshale",
    ]),
    loot("What can you loot from a bastion chest?", [
      "Gold Ingot|Gold,Block of Gold|Gold Block,Netherite Upgrade|Netherite Upgrade Smithing Template,Ancient Debris,Netherite Ingot,Netherite Scrap",
      "Gilded Blackstone,Crying Obsidian,Golden Apple|Gapple,Gold Nugget,Music Disc Pigstep|Pigstep,Snout Armor Trim|Snout|Snout Trim|Snout Armor Trim Smithing Template",
      "Arrow,Crossbow,Golden Axe,Golden Boots,Golden Chestplate,Golden Leggings,Golden Sword,Iron Ingot|Iron,Iron Nugget,String,Iron Chain|Chain,Cooked Porkchop,Diamond Pickaxe,Diamond Shovel,Enchanted Book,Golden Carrot,Block of Iron|Iron Block,Glowstone,Soul Sand,Diamond|Diamonds,Diamond Boots,Diamond Chestplate,Diamond Helmet,Diamond Leggings,Diamond Sword,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple",
      "Crimson Roots,Bone Block,Leather,Spectral Arrow,Obsidian,Nether Quartz|Quartz,Magma Cream,Iron Sword,Golden Helmet,Diamond Spear",
      "Lodestone,Raw Porkchop|Porkchop,Crimson Nylium,Saddle,Crimson Fungus,Snout Banner Pattern",
    ]),
    loot("Name an item from a woodland mansion loot chest.", [
      "Diamond Chestplate,Enchanted Book,Golden Apple|Gapple,Vex Armor Trim|Vex|Vex Trim|Vex Armor Trim Smithing Template",
      "Iron Ingot|Iron,Gold Ingot|Gold,Bread,Bone|Bones,Rotten Flesh,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple",
      "Bucket,Coal,Gunpowder,Music Disc Cat|Cat,Redstone Dust|Redstone,String,Wheat",
      "Melon Seeds,Pumpkin Seeds,Music Disc 13|13,Lead",
      "Resin Clump,Beetroot Seeds,Diamond Hoe,Chainmail Chestplate",
    ]),
    q("craft", "Name a banner design you can make with a loom.", [
      "Creeper Charge|Creeper,Skull Charge|Skull,Flower Charge|Flower,Globe",
      "Saltire|Diagonal Cross,Flow,Snout|Piglin,Guster,Thing|Mojang|Mojang Logo,Gradient",
      "Bordure|Border,Roundel|Circle,Per Bend Sinister|Diagonal Left,Per Bend|Diagonal Right,Per Bend Inverted|Diagonal Up Left,Per Bend Sinister Inverted|Diagonal Up Right,Base Gradient|Gradient Up,Per Fess|Half Horizontal,Per Fess Inverted|Half Horizontal Bottom,Per Pale|Half Vertical,Per Pale Inverted|Half Vertical Right,Lozenge|Diamond,Base Dexter Canton|Square Bottom Left,Base Sinister Canton|Square Bottom Right,Chief Dexter Canton|Square Top Left,Chief Sinister Canton|Square Top Right,Cross|Straight Cross,Pale|Stripe Center,Pale Dexter|Stripe Left,Fess|Stripe Middle,Pale Sinister|Stripe Right",
      "Bend Sinister|Stripe Downleft,Bend|Stripe Downright,Base|Stripe Bottom,Chief|Stripe Top,Chevron|Triangle Bottom,Inverted Chevron|Triangle Top",
      "Bordure Indented|Curly Border,Field Masoned|Bricks|Brick,Chief Indented|Triangles Top,Base Indented|Triangles Bottom,Paly|Small Stripes",
    ], "The Mojang logo pattern is officially called Thing."),
    q("stats", "Name an advancement on the Nether tab.", [
      "Nether,Into Fire,Return to Sender,A Furious Cocktail,How Did We Get Here?",
      "A Terrible Fortress,Hidden in the Depths,Cover Me in Debris,Hot Tourist Destinations",
      "Local Brewery,Not Quite \"Nine\" Lives,Bring Home the Beacon,Beaconator,Oooh Shiny!,Spooky Scary Skeleton,Who is Cutting Onions?",
      "This Boat Has Legs,Those Were the Days,Withering Heights,War Pigs",
      "Subspace Bubble,Country Lode Take Me Home,Feels Like Home,Uneasy Alliance",
    ]),
  ],
  [
    q("mobs", "Name a mob required for Monsters Hunted.", [
      "Zombie,Skeleton,Creeper,Spider,Enderman",
      "Blaze,Ender Dragon|Dragon,Wither,Wither Skeleton,Ghast,Slime,Witch,Drowned",
      "Cave Spider,Pillager,Husk,Piglin,Magma Cube,Guardian,Phantom,Shulker,Zombie Villager,Ravager,Evoker,Vindicator,Elder Guardian",
      "Hoglin,Piglin Brute,Zombified Piglin|Zombie Pigman,Silverfish,Stray,Vex,Breeze,Bogged,Parched,Zombie Horse,Frostbite",
      "Endermite,Zoglin,Creaking,Camel Husk,Zombie Nautilus",
    ], "The list includes the Creaking and the Zoglin. The Warden isn't required."),
    loot("What can a trial chamber vault drop, including ominous vaults?", [
      "Heavy Core,Wind Charge,Diamond|Diamonds,Emerald|Emeralds,Ominous Bottle",
      "Enchanted Book,Trident,Golden Apple|Gapple,Enchanted Golden Apple|Notch Apple|God Apple|Enchanted Gapple,Iron Ingot|Iron,Crossbow",
      "Diamond Axe,Block of Diamond,Diamond Chestplate,Flow Armor Trim|Flow|Flow Trim|Flow Armor Trim Smithing Template,Bolt Armor Trim|Bolt|Bolt Trim|Bolt Armor Trim Smithing Template,Arrow,Bow,Golden Carrot,Iron Chestplate,Shield",
      "Tipped Arrow,Honey Bottle,Iron Axe,Guster Banner Pattern,Block of Iron|Iron Block",
      "Music Disc Creator|Creator,Music Disc Precipice|Precipice,Flow Banner Pattern,Block of Emerald",
    ]),
    loot("What can you brush out of suspicious gravel at trail ruins?", [
      "Emerald|Emeralds,Brick,Coal,Clay,Wheat",
      "Gold Nugget,Flower Pot,String,Music Disc Relic|Relic,Host Armor Trim|Host|Host Trim|Host Armor Trim Smithing Template,Shaper Armor Trim|Shaper|Shaper Trim|Shaper Armor Trim Smithing Template",
      "Blue Dye,Blue Stained Glass Pane,Light Blue Stained Glass Pane,Pink Stained Glass Pane,Purple Stained Glass Pane,Red Candle,Red Stained Glass Pane,Wheat Seeds,Yellow Dye,Yellow Stained Glass Pane,Burn Pottery Sherd|Burn|Burn Sherd,Danger Pottery Sherd|Danger|Danger Sherd,Friend Pottery Sherd|Friend|Friend Sherd,Heart Pottery Sherd|Heart|Heart Sherd,Heartbreak Pottery Sherd|Heartbreak|Heartbreak Sherd,Howl Pottery Sherd|Howl|Howl Sherd,Raiser Armor Trim|Raiser|Raiser Trim|Raiser Armor Trim Smithing Template,Sheaf Pottery Sherd|Sheaf|Sheaf Sherd,Wayfinder Armor Trim|Wayfinder|Wayfinder Trim|Wayfinder Armor Trim Smithing Template",
      "Dead Bush,Lead,White Dye,Orange Dye,Light Blue Dye,Brown Candle,Green Candle,Purple Candle",
      "Wooden Hoe,Spruce Hanging Sign,Oak Hanging Sign,Magenta Stained Glass Pane,Beetroot Seeds",
    ]),
    q("craft", "Name a pottery sherd design.", [
      "Archer,Skull,Heart",
      "Arms Up,Prize,Blade,Miner",
      "Snort,Explorer,Friend,Howl,Plenty",
      "Burn,Danger,Mourner,Sheaf,Shelter",
      "Flow,Guster,Scrape,Heartbreak,Angler,Brewer",
    ]),
    q("art", "Name a painting you can hang in Survival.", [
      "Kebab med tre pepperoni|Kebab,Creebet,Skull and Roses,Wither,Pigscene",
      "Kong|Donkey Kong,Fighters,Skull On Fire|Burning Skull,de_aztec|Aztec|Aztec2,Pointer",
      "Albanian,Target Successfully Bombed,Bust,Cavebird,Bonjour Monsieur Courbet,Dennis,Finding,Graham,Match,Meditative,Paradisträd|Plant,The Pool,Prairie Ride,Seaside,Mortal Coil|Skeleton,The Stage Is Set,Sunflowers,sunset_dense,The void,Wanderer,Wasteland",
      "Unpacked,Backyard,Endboss,Orb,Bouquet,Baroque,Pond,Humble",
      "Cotán|Cotan,Fern,Tides,Changing,Lowmist,Passage,Owlemons",
    ]),
    q("stats", "Name an advancement on the Husbandry tab.", [
      "Husbandry,A Seedy Place,Two by Two,A Balanced Diet",
      "Best Friends Forever,Fishy Business,The Parrots and the Bats,Serious Dedication",
      "You've Got a Friend in Me,The Cutest Predator,A Complete Catalogue,With Our Powers Combined!,The Healing Power of Friendship!,Glow and Behold!,Smells Interesting,Planting the Past,Whatever Floats Your Goat!,Bee Our Guest,Tactical Fishing,Wax Off,Wax On",
      "Birthday Song,Shear Brilliance,Bukkit Bukkit,Total Beelocation,The Whole Pack",
      "Good as New,Uh-Oh,Stay Hydrated!,When the Squad Hops into Town,Little Sniffs",
    ]),
  ],
];


export const bank = originals.map((row, band) => [...row, ...expeditions[band], ...specialties[band]].map(groupAnswers));

// Check families again at the service boundary, including previously generated decks.
export function eligible(q) {
  if (!Array.isArray(q?.groups) || q.groups.length!==5 ||
    !q.groups.every(g=>Array.isArray(g) && g.length>0)) return false;
  const entries=q.groups.flat();
  if (entries.some(raw=>typeof raw!=="string")) return false;
  const names=entries.map(raw=>family(raw.split("|")[0],q.category).toLowerCase().replace(/[^a-z0-9]/g,""));
  const unique=new Set(names);
  return names.length>=20 && unique.size===names.length && !unique.has("");
}
export const offersChoice = q => /\bor\b/i.test(q.title);
if (bank.length!==7 || bank.some((row,i)=>{
  const single=i===6 ? row : row.filter(q=>!offersChoice(q));
  return single.filter(q=>!q.loot).length<3 || (i>=3 && single.filter(q=>q.loot).length<3) || !row.every(eligible);
})) {
  throw Error("Invalid Orefall deck");
}
