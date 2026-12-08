import { invoke } from "./invoke";
import { panelCache } from "./panel-cache";

export type NewsStory = { title: string; description: string; image?: string; url: string; published?: number };
type NewsPage = { stories: NewsStory[]; hasNext: boolean };
type Entry = { title?: string; description?: string; image?: string; url?: string; time?: number };

export const minecraftNews = panelCache<NewsPage>(12, {
  freshFor: 15 * 60_000,
  persist: { scope: "minecraft-news-v1", valid: page => Array.isArray(page?.stories) && page.stories.every(story => !!officialUrl(story.url)) },
});

function officialUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && ["www.minecraft.net", "minecraft.net"].includes(url.host) &&
        !url.username && !url.password) return url.href;
  } catch { /* Ignore malformed feed links. */ }
}

function plainText(value = "") {
  if (!value.includes("&")) return value.trim();
  const encoded = document.createElement("textarea");
  encoded.innerHTML = value.replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return encoded.value.trim();
}

export async function loadMinecraftNews(page: number): Promise<NewsPage> {
  const result = await invoke<{ results: Entry[]; page: number; hasNext: boolean }>("get_minecraft_news", { page });
  if (!Array.isArray(result?.results) || result.page !== page || typeof result.hasNext !== "boolean") {
    throw new Error("Minecraft returned an unreadable news feed.");
  }
  const stories: NewsStory[] = [];
  const seen = new Set<string>();
  for (const entry of result.results) {
    const url = officialUrl(entry?.url);
    const title = plainText(entry?.title);
    if (!url || !title || seen.has(url)) continue;
    seen.add(url);
    const summary = plainText(entry.description);
    stories.push({ title, url, image: officialUrl(entry.image), published: entry.time,
      description: /^tbd$/i.test(summary) || title === summary ? "" : summary });
  }
  if (result.results.length && !stories.length) throw new Error("Minecraft returned no readable articles.");
  return { stories, hasNext: result.hasNext };
}
