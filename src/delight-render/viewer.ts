import { createCharacterPreview, type CharacterMotionMode, type PreviewFrame } from "../services/character-motion";
import type { WingColors } from "../services/delight-wings";
import { loadCosmetics, type CosmeticSelection } from "./cosmetics";
import { skinMeshes } from "./geometry";
import { createGpu, type Surface } from "./gpu";
import { lookAt, mat4, multiply, perspective } from "./math";
import { anchors, attachOrbit, type Focus, type Framing, type View } from "./orbit";
import { createRig } from "./rig";
import { loadSkin } from "./skin";

export type { Focus, Framing, View, CosmeticSelection };
type Skin = Awaited<ReturnType<typeof loadSkin>>;
type Cosmetic = Awaited<ReturnType<typeof loadCosmetics>>;
type Lighting = { ambient: number; directional: number; angle?: number };
type Options = {
  front?: boolean;
  focus?: Focus;
  framing?: Framing;
  mode?: CharacterMotionMode;
  paused?: boolean;
  onError?: (e: Error) => void;
};
const owners = new WeakMap<HTMLCanvasElement, () => void>();
const toError = (cause: unknown) => (cause instanceof Error ? cause : new Error(String(cause)));

function sameAsset(a: CosmeticSelection, b: CosmeticSelection) {
  if (a.kind === "model" && b.kind === "model")
    return a.item.id === b.item.id && a.item.revision === b.item.revision;
  if (a.kind === "model" || b.kind === "model" || a.kind !== b.kind || a.texture !== b.texture) return false;
  const x = a.animation,
    y = b.animation;
  return (
    (!x && !y) ||
    x === y ||
    !!(
      x &&
      y &&
      x.atlasUrl === y.atlasUrl && x.detailUrl === y.detailUrl && x.detail === y.detail &&
      x.fps === y.fps &&
      x.loop === y.loop &&
      x.frameCount === y.frameCount &&
      x.frameWidth === y.frameWidth &&
      x.frameHeight === y.frameHeight &&
      x.columns === y.columns &&
      x.rows === y.rows
    )
  );
}

/** One canvas, one rendering context and one scheduling owner. Selections are read-only preview data. */
export function createDelightViewer(canvas: HTMLCanvasElement, options: Options = {}) {
  owners.get(canvas)?.();
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: true,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: "low-power",
  });
  if (!gl) throw new Error("This device could not open the WebGL2 character preview");
  let gpu: ReturnType<typeof createGpu> | undefined = createGpu(gl);
  let framing = options.framing ?? "player";
  const rig = createRig(),
    projection = mat4(),
    camera = mat4(),
    viewProjection = mat4();
  const eye = new Float32Array(3),
    target = new Float32Array(3),
    direction = new Float32Array(3),
    key = new Float32Array(3);
  const initialYaw = framing === "model" ? -0.13 : framing === "studio" ? -0.3 : -0.35;
  const view: View = {
    yaw: (options.front ? 0 : Math.PI) + initialYaw,
    pitch: framing === "model" ? 0.13 : 0,
    zoom: 1,
  };
  let lighting: Lighting =
    { ambient: 1, directional: 0 };
  let focus = options.focus ?? "body",
    skin: Skin | undefined,
    wearables: (Cosmetic | undefined)[] = [];
  let selection: readonly CosmeticSelection[] = [],
    palettes: (WingColors | undefined)[] = [];
  let skinRequest: AbortController | undefined, cosmeticRequest: AbortController | undefined;
  let cosmeticMotion = true,
    disposed = false,
    explicitVisible = true,
    hasHat = false;
  let cssWidth = canvas.clientWidth || 320,
    cssHeight = canvas.clientHeight || 430;

  function select() {
    if (!gpu) return;
    const all: Surface[] = [];
    if (skin)
      for (const body of skinMeshes(skin.variant)) {
        if (body.layer === "outer" && !skin.hasOverlay) continue;
        all.push({
          geometry: body,
          matrix: rig.matrices[body.part],
          texture: skin.image,
          layer: body.layer === "base" ? "opaque" : "outer",
          translucent: skin.blended.has(body.part),
          doubleSided: body.layer === "outer",
        });
      }
    for (const item of wearables) if (item) all.push(...item.meshes);
    gpu.select(all);
  }
  function size() {
    const dpr = framing === "player" ? 2 : Math.min(2, window.devicePixelRatio || 1);
    const scale = Math.min(1, (framing === "player" ? 320 : 600) / cssWidth, (framing === "player" ? 430 : 720) / cssHeight);
    const w = Math.max(1, Math.round(Math.round(cssWidth * scale) * dpr));
    const h = Math.max(1, Math.round(Math.round(cssHeight * scale) * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
  }
  function render(frame: PreviewFrame) {
    if (!gpu || disposed) return;
    size();
    const aspect = canvas.width / canvas.height,
      fov = ((framing === "model" ? 35 : 50) * Math.PI) / 180;
    const restY = framing === "model" ? (hasHat ? 20 : 18) : framing === "studio" ? 16 : 15.75;
    const baseRadius =
      framing === "model"
        ? Math.max(hasHat ? 70 : 55, 23 / (Math.tan(fov / 2) * aspect) + 5)
        : framing === "studio"
          ? 43.82
          : Math.max(42.4, 11 / (Math.tan(fov / 2) * aspect) + 4);
    const auraRadius = selection.some(s => s.kind === "model" && s.item.slot === "aura")
      ? Math.max(22, 16 / aspect) / Math.tan(fov / 2) + 7 : 0;
    const radius = Math.max(baseRadius, auraRadius) * view.zoom;
    const blend = framing === "studio" ? 0 : Math.min(1, (1 - view.zoom) / 0.72);
    const point = anchors[focus];
    target[0] = point[0] * blend;
    target[1] = restY + (point[1] - restY) * blend;
    target[2] = point[2] * blend;
    const flat = Math.cos(view.pitch);
    direction[0] = flat * Math.sin(view.yaw);
    direction[1] = Math.sin(view.pitch);
    direction[2] = flat * Math.cos(view.yaw);
    for (let i = 0; i < 3; i++) eye[i] = target[i] + direction[i] * radius;
    lookAt(camera, eye, target);
    perspective(projection, fov, aspect, 0.5, 320);
    multiply(viewProjection, projection, camera);
    const angle = view.yaw + (lighting.angle ?? -0.28),
      elevation = 0.32;
    key[0] = Math.sin(angle) * Math.cos(elevation);
    key[1] = Math.sin(elevation);
    key[2] = Math.cos(angle) * Math.cos(elevation);
    rig.update(frame.pose);
    let animated = false;
    for (const item of wearables) {
      if (!item) continue;
      const running = item.update(frame.cosmeticTime, rig.matrices, cosmeticMotion, camera);
      if (cosmeticMotion && item.animated && running !== false) animated = true;
    }
    motion.setCosmeticAnimated(animated);
    gpu.render(viewProjection, direction, key, lighting.ambient, lighting.directional);
  }
  const motion = createCharacterPreview({
    canvas,
    mode: options.mode,
    paused: options.paused,
    getAzimuth: () => view.yaw,
    draw: render,
    label: "delightRender",
  });
  const orbit = attachOrbit(canvas, view, () => framing, motion.invalidate);
  const resize = new ResizeObserver(([entry]) => {
    if (!entry || entry.contentRect.width <= 0 || entry.contentRect.height <= 0) return;
    cssWidth = entry.contentRect.width;
    cssHeight = entry.contentRect.height;
    motion.invalidate();
  });
  resize.observe(canvas);
  function lost(e: Event) {
    e.preventDefault();
    gpu = undefined;
    motion.setActive(false);
  }
  function restored() {
    if (disposed) return;
    try {
      gpu = createGpu(gl!);
      select();
      motion.setActive(explicitVisible);
      motion.invalidate();
    } catch (e) {
      gpu?.dispose();
      gpu = undefined;
      motion.setActive(false);
      options.onError?.(toError(e));
    }
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  let skinOwner: string | undefined;
  async function setSkin(source?: string | CanvasImageSource | ImageData, variant?: "auto" | "classic" | "slim", owner?: string) {
    if (disposed) return;
    skinRequest?.abort();
    const request = (skinRequest = new AbortController());
    const refreshing = !!source && !!owner && owner === skinOwner && !!skin;
    if (!refreshing) {
      skinOwner = undefined;
      skin = undefined;
      select();
      motion.invalidate();
    }
    try {
      const next = await loadSkin(source, variant, request.signal);
      if (request.signal.aborted) return;
      skinOwner = source ? owner : undefined;
      skin = next;
      select();
      motion.invalidate();
    } catch (e) {
      if (request.signal.aborted) return;
      if (refreshing) throw e;
      skin = undefined;
      if (source) {
        const fallback = await loadSkin(undefined, "classic", request.signal);
        if (request.signal.aborted) return;
        skin = fallback;
      }
      select();
      motion.invalidate();
      throw e;
    }
  }
  async function setCosmetics(items: readonly CosmeticSelection[], animate = cosmeticMotion) {
    if (disposed) return;
    cosmeticRequest?.abort();
    const request = (cosmeticRequest = new AbortController());
    // Retain unchanged slots even when moving between array indices. The scene owns
    // its sprite/clip phase and its immutable decoded textures for context recovery.
    const old = wearables.slice(),
      prior = selection;
    wearables = items.map((item) => {
      const index = prior.findIndex((other, i) => old[i] && sameAsset(other, item));
      if (index < 0) return undefined;
      const reusable = old[index];
      old[index] = undefined;
      return reusable;
    });
    for (const stale of old) stale?.dispose();
    selection = items;
    palettes = items.map((item) => (item.kind === "model" ? item.colors : undefined));
    cosmeticMotion = animate;
    hasHat = items.some((item) => item.kind === "model" && item.item.slot === "hat");
    select();
    motion.setCosmeticAnimated(animate && wearables.some((item) => item?.animated));
    motion.invalidate();
    const results = await Promise.allSettled(
      items.map((item, i) => (wearables[i] ? undefined : loadCosmetics(item, request.signal))),
    );
    const failed = results.find((result) => result.status === "rejected");
    if (request.signal.aborted || failed) {
      for (const result of results) if (result.status === "fulfilled") result.value?.dispose();
      if (failed?.status === "rejected" && !request.signal.aborted) throw failed.reason;
      return;
    }
    try {
      for (const [i, result] of results.entries()) {
        if (result.status === "fulfilled" && result.value) wearables[i] = result.value;
        const item = wearables[i],
          colors = palettes[i];
        if (colors) item?.setColors?.(colors);
        item?.update(motion.currentFrame().cosmeticTime, rig.matrices, cosmeticMotion, camera);
      }
      select();
      motion.setCosmeticAnimated(cosmeticMotion && wearables.some((item) => item?.animated));
      motion.invalidate();
    } catch (e) {
      for (const item of wearables) item?.dispose();
      wearables = [];
      select();
      motion.invalidate();
      throw e;
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    owners.delete(canvas);
    skinRequest?.abort();
    cosmeticRequest?.abort();
    resize.disconnect();
    orbit.dispose();
    motion.dispose();
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", restored);
    for (const item of wearables) item?.dispose();
    wearables = [];
    skin = undefined;
    gpu?.dispose();
    gpu = undefined;
    // Allow React's synchronous StrictMode remount to reuse its canvas and context.
    queueMicrotask(() => {
      if (!canvas.isConnected && !owners.has(canvas)) gl?.getExtension("WEBGL_lose_context")?.loseContext();
    });
  }
  owners.set(canvas, dispose);
  queueMicrotask(() => {
    if (!disposed && !skinRequest) void setSkin().catch((e) => options.onError?.(toError(e)));
  });
  return {
    setSkin,
    setCosmetics,
    dispose,
    setColors(index: number, colors: WingColors) {
      if (disposed || selection[index]?.kind !== "model") return;
      palettes[index] = colors;
      wearables[index]?.setColors?.(colors);
      motion.invalidate();
    },
    setCosmeticMotion(enabled: boolean) {
      cosmeticMotion = enabled;
      motion.setCosmeticAnimated(enabled && wearables.some((item) => item?.animated));
      motion.invalidate();
    },
    setMotion: motion.setMode,
    setFrameRate: motion.setFrameRate,
    setPaused: motion.setPaused,
    setVisible(active: boolean) {
      explicitVisible = active;
      motion.setActive(active && !!gpu);
    },
    setFocus(next: Focus) {
      focus = next;
      motion.invalidate();
    },
    setView: orbit.modify,
    setTransition: motion.setTransition,
    getView: (): View => ({ ...view }),
    setFraming(next: Framing) {
      if (next !== framing) {
        framing = next;
        motion.invalidate();
      }
    },
    setLighting(next: Lighting) {
      lighting = { ...lighting, ...next };
      motion.invalidate();
    },
    resources: () =>
      gpu?.resources() ?? { programs: 0, geometries: 0, textures: 0, geometryBytes: 0, textureBytes: 0 },
    // The WebGL drawing buffer is discarded between frames. Copy a single
    // rendered pose for a local transition without creating another viewer.
    copyFrame() {
      if (disposed || !gpu || gl?.isContextLost()) return;
      const still = document.createElement("canvas");
      const context = still.getContext("2d");
      if (!context) return;
      render(motion.currentFrame());
      still.width = canvas.width;
      still.height = canvas.height;
      context.drawImage(canvas, 0, 0);
      return still;
    },
    async captureStill(): Promise<Blob> {
      if (disposed || !gpu || gl?.isContextLost()) throw new Error("The character preview is unavailable");
      render(motion.currentFrame());
      return new Promise((resolve, reject) =>
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Could not capture the character preview"))),
          "image/png",
        ),
      );
    },
  };
}
export type DelightViewer = ReturnType<typeof createDelightViewer>;
