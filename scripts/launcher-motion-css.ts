import { resolve, sep } from "node:path";
import type { Container, Plugin } from "postcss";

// Keep the authored media queries readable. The effective preference already
// includes the OS signal, so checking it again in CSS would defeat the override.
function scopeRules(container: Container, gate: string) {
  container.each(node => {
    if (node.type === "rule") {
      // Zero added specificity, including for rules that already target :root.
      // Nested selectors inherit their outer rule and need no second prefix.
      const root = /^(?:html|:root)(?![\w-])/;
      node.selectors = node.selectors.map(selector => root.test(selector)
        ? selector.replace(root, "$&:where(" + gate + ")")
        : ":where(:root" + gate + ") " + selector);
    } else if (node.type === "atrule" && node.nodes) {
      scopeRules(node, gate);
    }
  });
}

export function launcherMotionCss(): Plugin {
  const source = resolve("src") + sep;
  return {
    postcssPlugin: "delight-launcher-motion",
    Once(root) {
      const file = root.source?.input.file;
      if (!file || !resolve(file).startsWith(source)) return;
      root.walkAtRules("media", media => {
        const match = /^\(\s*prefers-reduced-motion\s*:\s*(reduce|no-preference)\s*\)$/.exec(media.params);
        if (!match || !media.nodes) return;
        scopeRules(media, match[1] === "reduce" ? '[data-animations="off"]' : '[data-animations="on"]');
        media.replaceWith(...media.nodes);
      });
    },
  };
}
