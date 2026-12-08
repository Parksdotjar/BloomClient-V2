import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import iconMap from "../src/launcher-icon-map.json";

// Built from the two pinned SVG packages. A view loads only the glyphs the
// launcher uses, and only the chosen family's geometry enters its JS chunk.
export function launcherIconAssets(): Plugin {
  const prefix = "virtual:launcher-icons/";
  let packages: string;

  function paths(file: string) {
    const svg = readFileSync(file, "utf8");
    const paths = Array.from(svg.matchAll(/<path\b([^>]*)\/>/g), ([, attributes]) => {
      const d = /\bd="([^"]+)"/.exec(attributes)?.[1];
      if (!d) throw new Error(`Missing path geometry in ${file}`);
      const opacity = /\bopacity="([^"]+)"/.exec(attributes)?.[1];
      return opacity ? [d, Number(opacity)] : [d];
    });
    if (!paths.length) throw new Error(`No SVG paths in ${file}`);
    return paths;
  }

  return {
    name: "launcher-icon-assets",
    configResolved(config) { packages = join(config.root, "node_modules"); },
    resolveId(id) { if (id.startsWith(prefix)) return "\0" + id; },
    load(id) {
      if (!id.startsWith("\0" + prefix)) return;
      const set = id.slice(prefix.length + 1);
      const [family, style] = set.split("-");
      const material = family === "material";
      const filled: Record<string, ReturnType<typeof paths>> = {};
      const outline: Record<string, ReturnType<typeof paths>> = {};
      for (const [name, symbol] of Object.entries(iconMap)) {
        if (material) {
          const folder = join(packages, "@material-symbols/svg-600", style);
          filled[name] = paths(join(folder, symbol + "-fill.svg"));
          outline[name] = paths(join(folder, symbol + ".svg"));
        } else {
          const suffix = style === "regular" ? "" : "-" + style;
          filled[name] = paths(join(packages, "@phosphor-icons/core/assets", style, name + suffix + ".svg"));
        }
      }
      const selection = material ? { iconLibrary: family, materialShape: style } : { iconLibrary: family, phosphorWeight: style };
      const table = { set, selection, viewBox: material ? "0 -960 960 960" : "0 0 256 256", filled, outline: material ? outline : undefined };
      return `export default ${JSON.stringify(table)};`;
    },
  };
}
