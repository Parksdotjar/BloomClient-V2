// Shared with the launcher and public partner pages by the Partner Studio build.
const brands: Record<string, string> = {
  "youtube.com": "YouTube", "twitch.tv": "Twitch", "discord.com": "Discord",
  "github.com": "GitHub", "x.com": "X", "instagram.com": "Instagram",
  "tiktok.com": "TikTok", "spotify.com": "Spotify", "reddit.com": "Reddit", "bsky.app": "Bluesky",
};
const aliases: Record<string, string> = {
  "youtu.be": "youtube.com", "discord.gg": "discord.com", "discordapp.com": "discord.com",
  "twitter.com": "x.com", "redd.it": "reddit.com", "spotify.link": "spotify.com",
};
export const fallbackSocialIcon = "/partner-studio/assets/social-link.svg";

export function partnerSocialLink(rawUrl: string, label?: string) {
  let url: URL;
  try { url = new URL(rawUrl); } catch { return; }
  if (url.protocol !== "https:" || url.username || url.password) return;

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const base = host.split(".").slice(-2).join(".");
  const domain = Object.hasOwn(aliases, base) ? aliases[base] : base;
  const brand = Object.hasOwn(brands, domain) ? brands[domain] : undefined;
  const name = label?.trim() || brand || host;
  const title = brand && name.toLowerCase() !== brand.toLowerCase() ? `${name} · ${brand}` : name;
  const isPublicHost = host.includes(".") && !/\.(?:local|localhost|internal|test|invalid|example|\d+)$/.test(host);
  const icon = brand ? `/partner-studio/assets/social-${domain}.png`
    : isPublicHost ? `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(host)}`
    : fallbackSocialIcon;
  return { href: url.href, icon, title };
}

export function useFallbackSocialIcon(image: HTMLImageElement) {
  if (image.getAttribute("src") !== fallbackSocialIcon) image.src = fallbackSocialIcon;
}
