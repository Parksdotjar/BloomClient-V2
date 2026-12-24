import { boxAtlas, skinLayout, type AtlasRect, type BoxFace, type BodyPart, type SkinVariant } from "./geometry";

export type SkinHint = SkinVariant | "auto";
type Pixels = Uint8ClampedArray<ArrayBufferLike>;
const armMarkers: AtlasRect[] = [
  [50, 16, 2, 4],
  [54, 20, 2, 12],
  [42, 48, 2, 4],
  [46, 52, 2, 12],
];

function validate(width: number, height: number) {
  if (!Number.isSafeInteger(width) || width < 64 || width % 64 !== 0 || (height !== width && height * 2 !== width))
    throw new Error("Expected a 64×64 or legacy 64×32 skin, or an integer-resolution multiple.");
}
function eachPixel(rect: AtlasRect, width: number, fn: (i: number) => void) {
  const scale = width / 64;
  const [u, v, w, h] = rect;
  for (let y = v * scale; y < (v + h) * scale; y++) {
    let i = 4 * (y * width + u * scale);
    for (let x = 0; x < w * scale; x++, i += 4) fn(i);
  }
}
function infer(data: Pixels, width: number): SkinVariant {
  let transparent = false,
    black = true,
    white = true;
  for (const rect of armMarkers)
    eachPixel(rect, width, (i) => {
      transparent ||= data[i + 3] !== 255;
      black &&= data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 0;
      white &&= data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255;
    });
  return transparent || black || white ? "slim" : "classic";
}
function mirrorLegacyLimb(
  data: Pixels,
  width: number,
  source: Record<BoxFace, AtlasRect>,
  target: Record<BoxFace, AtlasRect>,
) {
  const scale = width / 64;
  for (const face of Object.keys(target) as BoxFace[]) {
    const [u, v, w, h] = target[face];
    const [su, sv] = source[face === "west" ? "east" : face === "east" ? "west" : face];
    for (let y = 0; y < h * scale; y++)
      for (let x = 0; x < w * scale; x++) {
        const from = 4 * ((sv * scale + y) * width + (su + w) * scale - 1 - x),
          to = 4 * ((v * scale + y) * width + u * scale + x);
        data[to] = data[from];
        data[to + 1] = data[from + 1];
        data[to + 2] = data[from + 2];
        data[to + 3] = data[from + 3];
      }
  }
}

/** Takes ownership of decoded pixels. The modern square sheet usually needs no extra allocation. */
export function normalizeSkinPixels(source: Pixels, width: number, height: number, hint?: SkinHint) {
  validate(width, height);
  if (source.length !== width * height * 4) throw new Error("Incomplete skin pixels.");
  const legacy = height !== width;
  const variant = hint === "classic" || hint === "slim" ? hint : legacy ? "classic" : infer(source, width);
  let paintedBackground = true;
  for (let i = 3; i < source.length; i += 4)
    if (source[i] !== 255) {
      paintedBackground = false;
      break;
    }
  const pixels = legacy ? new Uint8ClampedArray(width * width * 4) : source;
  if (legacy) {
    pixels.set(source);
    const leg: [number, number, number] = [4, 12, 4];
    const arm: [number, number, number] = [variant === "slim" ? 3 : 4, 12, 4];
    mirrorLegacyLimb(pixels, width, boxAtlas([0, 16], leg), boxAtlas([16, 48], leg));
    mirrorLegacyLimb(pixels, width, boxAtlas([40, 16], arm), boxAtlas([32, 48], arm));
  }
  let hasOverlay = false;
  const blended = new Set<BodyPart>();
  for (const part of skinLayout(variant)) {
    for (const rect of Object.values(boxAtlas(part.base, part.size)))
      eachPixel(rect, width, (i) => {
        pixels[i + 3] = 255;
      });
    let partial = false;
    for (const rect of Object.values(boxAtlas(part.outer, part.size)))
      eachPixel(rect, width, (i) => {
        // A sheet painted edge-to-edge was historically imported as a flat legacy-style skin.
        if (paintedBackground) pixels[i + 3] = 0;
        const a = pixels[i + 3];
        hasOverlay ||= a > 0;
        partial ||= a > 0 && a < 255;
      });
    if (partial) blended.add(part.part);
  }
  return { pixels, variant, blended, hasOverlay, translucent: blended.size > 0 };
}

type SkinSource = string | CanvasImageSource | ImageData;
export type LoadedSkin = {
  image: HTMLCanvasElement;
  variant: SkinVariant;
  blended: ReadonlySet<BodyPart>;
  hasOverlay: boolean;
  translucent: boolean;
};
function sourceSize(image: CanvasImageSource) {
  if ("naturalWidth" in image) return [image.naturalWidth, image.naturalHeight];
  if ("videoWidth" in image) return [image.videoWidth, image.videoHeight];
  if ("displayWidth" in image) return [image.displayWidth, image.displayHeight];
  const { width, height } = image;
  return [
    typeof width === "number" ? width : width.baseVal.value,
    typeof height === "number" ? height : height.baseVal.value,
  ];
}

export async function loadSkin(
  source: SkinSource | undefined,
  hint: SkinHint | undefined,
  signal: AbortSignal,
): Promise<LoadedSkin> {
  signal.throwIfAborted();
  if (typeof source === "string") {
    const image = new Image();
    if (!source.startsWith("data:")) image.crossOrigin = "anonymous";
    const cancel = () => image.removeAttribute("src");
    signal.addEventListener("abort", cancel, { once: true });
    try {
      image.src = source;
      await image.decode();
      signal.throwIfAborted();
      source = image;
    } finally {
      signal.removeEventListener("abort", cancel);
    }
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Skin texture decoding is unavailable.");
  let raw: ImageData;
  if (!source) {
    canvas.width = canvas.height = 64;
    for (const part of skinLayout(hint === "slim" ? "slim" : "classic")) {
      ctx.fillStyle = part.part === "head" ? "#9d9fa2" : part.part.endsWith("Leg") ? "#45474b" : "#74777d";
      for (const [x, y, w, h] of Object.values(boxAtlas(part.base, part.size))) ctx.fillRect(x, y, w, h);
    }
    raw = ctx.getImageData(0, 0, 64, 64);
    hint ??= "classic";
  } else if (source instanceof ImageData) {
    validate(source.width, source.height);
    raw = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height);
  } else {
    const [width, height] = sourceSize(source);
    validate(width, height);
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, width, height);
    raw = ctx.getImageData(0, 0, width, height);
  }
  const { pixels, ...metadata } = normalizeSkinPixels(raw.data, raw.width, raw.height, hint);
  if (canvas.width !== raw.width) canvas.width = raw.width;
  if (canvas.height !== raw.width) canvas.height = raw.width;
  ctx.putImageData(pixels === raw.data ? raw : new ImageData(pixels, raw.width, raw.width), 0, 0);
  return { image: canvas, ...metadata };
}
