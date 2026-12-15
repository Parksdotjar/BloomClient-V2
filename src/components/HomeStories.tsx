import { useCallback, useState, type PointerEvent } from "react";
import { waapi } from "animejs/waapi";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowLeftIcon, ArrowRightIcon } from "../launcher-icons";
import { loadMinecraftNews, minecraftNews, type NewsStory } from "../services/minecraft-news";
import { useHomeEdgeEase } from "./useHomeEdgeEase";
import { usePanel } from "../services/panel-cache";

const delight: NewsStory = {
  title: "Delight Launcher release notes", description: "Read the changes in the latest published launcher release.",
  image: "delight-logo.png", url: "https://github.com/Parksdotjar/BloomClient-V2/releases/latest",
};
const topics = ["Minecraft", "Delight"] as const;
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" });

function hoverStory(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType === "touch") return;
  const content = event.currentTarget.firstElementChild;
  if (!(content instanceof HTMLElement)) return;
  const { animations, performance } = document.documentElement.dataset;
  if (animations !== "on" || performance === "ultra" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    content.style.removeProperty("transform");
    return;
  }
  waapi.animate(content, {
    transform: event.type === "pointerenter" ? "translateY(-5px)" : "translateY(0px)",
    duration: 260,
    ease: "outCubic",
  });
}

export function HomeStories() {
  const news = useHomeEdgeEase();
  const [topic, setTopic] = useState<typeof topics[number]>("Minecraft");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const load = useCallback(() => loadMinecraftNews(page), [page]);
  const feed = usePanel(minecraftNews, topic === "Minecraft" ? String(page) : null, load);
  const stories = topic === "Minecraft" ? feed.value?.stories ?? [] : [delight];
  const read = async (story: NewsStory) => {
    setError("");
    try { await openUrl(story.url); } catch { setError("The article could not be opened in your browser."); }
  };
  return <section ref={news} className="home-news" aria-label="News">
    <header><h2>News</h2><nav aria-label="News topics">{topics.map(item =>
      <button key={item} aria-pressed={topic === item} onClick={() => { setTopic(item); setError(""); }}>{item}</button>)}</nav>
      {topic === "Minecraft" && (page > 1 || feed.value?.hasNext) && <div className="news-pagination" role="group" aria-label="News pages">
        <button aria-label="Previous news page" title="Previous news page" disabled={page === 1} onClick={() => { setPage(page - 1); setError(""); }}><ArrowLeftIcon size={16}/></button>
        <span aria-live="polite">Page {page}</span>
        <button aria-label="Next news page" title="Next news page" disabled={!feed.value?.hasNext} onClick={() => { setPage(page + 1); setError(""); }}><ArrowRightIcon size={16}/></button>
      </div>}
    </header>
    {topic === "Minecraft" && feed.error && <p role="status">{stories.length ? "Showing saved articles. " : ""}Couldn’t refresh Minecraft news. <button className="news-retry" onClick={feed.retry}>Retry</button></p>}
    {topic === "Minecraft" && !feed.error && !stories.length && <p role="status">{feed.value ? "No articles on this page." : "Loading Minecraft news…"}</p>}
    <div className="home-news-grid">{stories.map(story =>
      <button key={story.url} onPointerEnter={hoverStory} onPointerLeave={hoverStory} onClick={() => void read(story)}>
        <span className="news-story-content">
          {story.image && <img className={topic === "Delight" ? "brand-cover" : ""} loading="lazy" decoding="async" src={story.image} alt=""/>}
          <strong>{story.title}</strong>
          {!!story.published && <time dateTime={new Date(story.published * 1000).toISOString()}>{dateFormat.format(story.published * 1000)}</time>}
          {story.description && <span>{story.description}</span>}
        </span>
      </button>)}</div>
    {error && <p role="alert">{error}</p>}
  </section>;
}
