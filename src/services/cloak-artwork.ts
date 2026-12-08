import { isPublicArtwork, loadPublishedPicture } from "./partner-picture";
import { invoke } from "./invoke";

const leaseUrl = /^https:\/\/api\.north\.bloomclient\.org\/minecraft\/v1\/capes\/assets\/([\w-]{43})$/;
export const isLeasedCloakArtwork = (source: string) => leaseUrl.test(source);

type Job = {
  source: string;
  lease: string;
  consumers: Set<AbortSignal>;
  result: Promise<string>;
  finish: (url: string) => void;
};
const resolved = new Map<string, string>();
export const cachedCloakArtwork = (source: string) => resolved.get(source);
window.addEventListener("bloom-clear-transient-caches", () => resolved.clear());
const pending = new Map<string, Job>();
const queue: Job[] = [];
let active = 0;

function drain() {
  while (active < 4 && queue.length) {
    const job = queue.shift()!;
    if ([...job.consumers].every(signal => signal.aborted)) {
      pending.delete(job.source);
      job.finish(job.source);
      continue;
    }
    active++;
    void invoke<string | null>("get_cloak_artwork", { lease: job.lease })
      .then(value => {
        if (value) {
          resolved.set(job.source, value);
          if (resolved.size > 16) resolved.delete(resolved.keys().next().value!);
        }
        job.finish(value || job.source);
      }, () => job.finish(job.source))
      .finally(() => {
        pending.delete(job.source);
        active--;
        drain();
      });
  }
}

export function resolveCloakArtwork(source: string, signal: AbortSignal): Promise<string> {
  const warm = resolved.get(source);
  if (warm) return Promise.resolve(warm);
  const lease = leaseUrl.exec(source)?.[1];
  if (!lease || signal.aborted) return Promise.resolve(source);
  const existing = pending.get(source);
  if (existing) {
    existing.consumers.add(signal);
    return existing.result;
  }
  let finish!: (url: string) => void;
  const result = new Promise<string>(resolve => { finish = resolve; });
  const job = { source, lease, consumers: new Set([signal]), result, finish };
  pending.set(source, job);
  queue.push(job);
  drain();
  return result;
}

export async function loadCloakImage(source: string, signal: AbortSignal) {
  if (isPublicArtwork(source)) { const image = await loadPublishedPicture(source); signal.throwIfAborted(); return image; }
  const url = await resolveCloakArtwork(source, signal);
  signal.throwIfAborted();
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = url;
  await image.decode();
  return image;
}
