export const coverNames = {
  "deep-freeze": "Deep Freeze",
  "wilderness-bound": "Wilderness Bound",
  "chaos-cubed": "Chaos Cubed",
  "tiny-takeover": "Tiny Takeover",
  "mounts-of-mayhem": "Mounts of Mayhem",
  "copper-age": "The Copper Age",
  "chase-the-skies": "Chase the Skies",
  "spring-to-life": "Spring to Life",
  "garden-awakens": "The Garden Awakens",
  "bundles-of-bravery": "Bundles of Bravery",
  "tricky-trials": "Tricky Trials",
  "trails-and-tales": "Trails & Tales",
  "wild-update": "The Wild Update",
  "caves-cliffs-2": "Caves & Cliffs II",
  "caves-cliffs-1": "Caves & Cliffs I",
  "nether-update": "Nether Update",
  "buzzy-bees": "Buzzy Bees",
  "village-and-pillage": "Village & Pillage",
  "update-aquatic": "Update Aquatic",
  "world-of-color": "World of Color",
  java: "Java Edition",
};
export type Cover = keyof typeof coverNames;
export const coverIds = Object.keys(coverNames) as Cover[];
export const coverUrl = (cover: Cover) => "/client-covers/" + cover + ".webp";

// Java hotfixes keep the artwork of the drop they belong to. In 1.21
// multiple drops shared a minor version, so the patch number matters.
const drops: Readonly<Record<string, Cover>> = {
  "26.4": "deep-freeze",
  "26.3": "wilderness-bound",
  "26.2": "chaos-cubed",
  "26.1": "tiny-takeover",
  "1.20": "trails-and-tales",
  "1.19": "wild-update",
  "1.18": "caves-cliffs-2",
  "1.17": "caves-cliffs-1",
  "1.16": "nether-update",
  "1.15": "buzzy-bees",
  "1.14": "village-and-pillage",
  "1.13": "update-aquatic",
  "1.12": "world-of-color",
};

const drops121: readonly Cover[] = [
  "tricky-trials", "tricky-trials", "bundles-of-bravery", "bundles-of-bravery",
  "garden-awakens", "spring-to-life", "chase-the-skies", "chase-the-skies",
  "chase-the-skies", "copper-age", "copper-age", "mounts-of-mayhem",
];

export function releaseCover(version: string): Cover {
  const match = /^(\d+\.\d+)(?:\.(\d+))?(?:-(?:pre|rc|snapshot-?)\d+)?$/i.exec(version.trim());
  const release = match?.[1];
  const cover = release === "1.21" ? drops121[Number(match?.[2] ?? 0)] : drops[release ?? ""];
  return cover ?? "java";
}

// Only store local artwork IDs. Never use saved preferences as image URLs.
export const coverKey = "delight-instance-covers-v1";
export function readCovers() {
  const covers = new Map<string, Cover>();
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(coverKey) ?? "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      for (const [id, cover] of Object.entries(saved)) {
        if (typeof cover === "string" && Object.hasOwn(coverNames, cover)) covers.set(id, cover as Cover);
      }
    }
  } catch { /* Missing or invalid preferences use the installed version. */ }
  return covers;
}
