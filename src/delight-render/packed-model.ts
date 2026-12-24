import { cosmeticShade } from "../services/cosmetic-shading";
import {
  readWingRuntime,
  type WingBatch,
  type WingColors,
  type WingRevision,
  type WingRuntime,
} from "../services/delight-wings";
import { mat4, multiply } from "./math";
import type { CosmeticMesh, CosmeticScene } from "./cosmetics";

type Paint = Pick<WingBatch, "mix" | "texture" | "tint" | "color" | "shineRow"> & { base: number; shade?: number };
type Group = { joint: number; palette: boolean; paint: number; geometry: CosmeticMesh["geometry"] };
type Model = ReturnType<typeof prepare>;
const models = new Map<string, Model>();
let retainedBytes = 0;
const maxBytes = 4 * 1024 * 1024;
window.addEventListener("bloom-clear-transient-caches", () => {
  models.clear();
  retainedBytes = 0;
});
const rgb = (value: string | undefined) => parseInt((value ?? "#ffffff").slice(1), 16);
function singlePixel(bytes?: Uint8Array) {
  if (!bytes || bytes.byteLength < 24) return false;
  const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return header.getUint32(16) === 1 && header.getUint32(20) === 1;
}

// Immutable CPU data can survive reopening a viewer. Each live scene owns its matrices,
// decoded textures and palette; GPU buffers/textures belong only to the caller's WebGL context.
function prepare(model: WingRuntime, files: Record<string, Uint8Array>, defaults: WingColors) {
  const paints: Paint[] = [],
    sources: Record<string, Uint8Array> = {};
  const groups = new Map<
    string,
    { joint: number; palette: boolean; paint: number; batches: { batch: WingBatch; paint: number }[] }
  >();
  const keys = new Map<string, number>();
  for (const batch of model.batches) {
    const bytes = files[batch.texture];
    if (!bytes || !batch.vertices.length || batch.vertices.length % 32 !== 0)
      throw Error("Invalid cosmetic batch");
    sources[batch.texture] = bytes;
    const key = [batch.texture, batch.tint, batch.color, batch.mix, batch.shineRow].join("/");
    let paint = keys.get(key);
    if (paint === undefined) {
      paint = paints.length;
      keys.set(key, paint);
      paints.push({
        mix: batch.mix,
        texture: batch.texture,
        tint: batch.tint,
        color: batch.color,
        shineRow: batch.shineRow,
        base: batch.tint === "fixed" ? 0 : rgb(defaults[batch.tint]),
        shade: batch.color ? rgb(batch.color) : undefined,
      });
    }
    // Flat-textured voxel models often have dozens of individual color bands. Preserve the
    // actual texel RGBA and each authored shade with one palette entry per material.
    const palette = singlePixel(bytes);
    const groupKey = batch.matrix + "/" + (palette ? "palette" : paint);
    let group = groups.get(groupKey);
    if (!group) {
      group = { joint: batch.matrix, palette, paint, batches: [] };
      groups.set(groupKey, group);
    }
    group.batches.push({ batch, paint });
  }
  const parts: Group[] = Array.from(groups.values(), (group) => {
    const count = group.batches.reduce((sum, entry) => sum + entry.batch.vertices.length / 8, 0);
    const vertices = new Float32Array(count * 8);
    const indices = count <= 65535 ? new Uint16Array(count * 1.5) : new Uint32Array(count * 1.5);
    let first = 0,
      idx = 0;
    for (const { batch, paint } of group.batches) {
      vertices.set(batch.vertices, first * 8);
      const end = first + batch.vertices.length / 8;
      if (group.palette)
        for (let i = first; i < end; i++) {
          vertices[i * 8 + 6] = (paint + 0.5) / paints.length;
          vertices[i * 8 + 7] = 0.5;
        }
      for (let i = first; i < end; i += 4) {
        indices[idx++] = i;
        indices[idx++] = i + 1;
        indices[idx++] = i + 3;
        indices[idx++] = i + 1;
        indices[idx++] = i + 2;
        indices[idx++] = i + 3;
      }
      first = end;
    }
    return { joint: group.joint, palette: group.palette, paint: group.paint, geometry: { vertices, indices } };
  });
  const joints = model.frames[0].matrices.length,
    stride = joints * 16;
  const keysAt = Float32Array.from(model.frames, (frame) => frame.time);
  let frames = new Float32Array(model.frames.length * stride);
  let moving = false;
  for (let i = 0; i < model.frames.length; i++) {
    for (let j = 0; j < joints; j++) {
      const values = model.frames[i].matrices[j];
      if (values?.length !== 16) throw Error("Invalid cosmetic joint");
      frames.set(values, i * stride + j * 16);
      if (i && !moving && values.some((v, k) => Math.fround(v) !== frames[j * 16 + k])) moving = true;
    }
  }
  if (!moving) frames = frames.slice(0, stride);
  const bytes =
    Object.values(sources).reduce((n, bytes) => n + bytes.byteLength, 0) +
    frames.byteLength +
    keysAt.byteLength +
    parts.reduce((n, p) => n + p.geometry.indices.byteLength + p.geometry.vertices.byteLength, 0);
  const finalShineRow = paints.reduce((last, paint) => Math.max(last, paint.shineRow ?? -1), -1);
  return {
    aura: model.aura,
    parts,
    paints,
    sources,
    joints,
    frames,
    keysAt,
    bytes,
    moving,
    duration: model.duration,
    hasShine: finalShineRow >= 0,
    finalShineRow,
    hasPalette: parts.some((p) => p.palette),
  };
}

async function read(item: WingRevision, signal: AbortSignal) {
  const key = [item.id, item.revision, item.slot].join("/");
  const previous = models.get(key);
  if (previous) {
    models.delete(key);
    models.set(key, previous);
    return previous;
  }
  const { model, files } = await readWingRuntime(item, signal);
  signal.throwIfAborted();
  const ready = prepare(model, files, item.defaults);
  const shared = models.get(key);
  if (shared) return shared;
  if (ready.bytes <= maxBytes) {
    while (models.size && (models.size >= 8 || retainedBytes + ready.bytes > maxBytes)) {
      const oldest = models.keys().next().value!;
      retainedBytes -= models.get(oldest)!.bytes;
      models.delete(oldest);
    }
    retainedBytes += ready.bytes;
    models.set(key, ready);
  }
  return ready;
}

export async function loadPackedModel(
  item: WingRevision,
  initialColors: WingColors,
  signal: AbortSignal,
): Promise<CosmeticScene> {
  const model = await read(item, signal);
  const images = new Map<string, ImageBitmap>(),
    flat = new Map<string, Uint8ClampedArray>();
  const dispose = () => {
    for (const image of images.values()) image.close();
    images.clear();
  };
  try {
    for (const [path, bytes] of Object.entries(model.sources)) {
      signal.throwIfAborted();
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: "image/png" }), {
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      });
      images.set(path, image);
      if (image.width === 1 && image.height === 1) {
        const pixel = document.createElement("canvas");
        pixel.width = pixel.height = 1;
        const ctx = pixel.getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        flat.set(path, ctx.getImageData(0, 0, 1, 1).data);
        image.close();
        images.delete(path);
      }
    }
    signal.throwIfAborted();
    const palette = model.hasPalette ? document.createElement("canvas") : undefined;
    if (palette) {
      palette.width = model.paints.length;
      palette.height = 1;
    }
    const painter = palette?.getContext("2d");
    const strip = painter?.createImageData(model.paints.length, 1);
    const tint = model.paints.map(() => new Float32Array(3));
    const joints = Array.from({ length: model.joints }, mat4);
    const world = joints.map(() => mat4());
    const meshes: CosmeticMesh[] = model.parts.map((part) => ({
      geometry: part.geometry,
      matrix: world[part.joint],
      texture: part.palette ? palette! : images.get(model.paints[part.paint].texture)!,
      layer: "cutout",
      packed: true,
      doubleSided: true,
      tint: part.palette ? undefined : tint[part.paint],
      textureVersion: part.palette ? 0 : undefined,
    }));
    let colors = initialColors,
      dirty = true,
      shineStep = NaN,
      textureVersion = 0,
      jointTime = NaN;
    function recolor(row: number) {
      if (!dirty && row === shineStep) return;
      let changed = false;
      for (let i = 0; i < model.paints.length; i++) {
        const p = model.paints[i];
        let color = p.shade ?? 0xffffff;
        if (p.tint !== "fixed") {
          const chosen = rgb(colors[p.tint]),
            delta = p.shineRow === undefined ? 3 : Math.abs(p.shineRow - row);
          const shine = delta === 0 ? 0.23 : delta === 1 ? 0.14 : delta === 2 ? 0.07 : 0;
          color = p.shade === undefined ? chosen : cosmeticShade(chosen, p.base, p.shade, shine);
        }
        if (model.aura && p.mix !== undefined) {
          const a = rgb(colors.left), b = rgb(colors.right);
          color = 0;
          for (let shift = 0; shift < 24; shift += 8)
            color |= Math.round(((a >> shift) & 255) * (1-p.mix) + ((b >> shift) & 255) * p.mix) << shift;
        }
        const r = color >> 16,
          g = (color >> 8) & 255,
          b = color & 255;
        tint[i][0] = r / 255;
        tint[i][1] = g / 255;
        tint[i][2] = b / 255;
        const texel = flat.get(p.texture);
        if (strip && texel) {
          const k = i * 4,
            red = Math.round((r * texel[0]) / 255),
            green = Math.round((g * texel[1]) / 255),
            blue = Math.round((b * texel[2]) / 255);
          if (
            strip.data[k] !== red ||
            strip.data[k + 1] !== green ||
            strip.data[k + 2] !== blue ||
            strip.data[k + 3] !== texel[3]
          ) {
            strip.data[k] = red;
            strip.data[k + 1] = green;
            strip.data[k + 2] = blue;
            strip.data[k + 3] = texel[3];
            changed = true;
          }
        }
      }
      if (painter && strip && changed) {
        painter.putImageData(strip, 0, 0);
        textureVersion++;
        for (let i = 0; i < meshes.length; i++)
          if (model.parts[i].palette) meshes[i].textureVersion = textureVersion;
      }
      dirty = false;
      shineStep = row;
    }
    recolor(-100);
    // Draft 3 seats this published tail at the waist, in torso-local coordinates.
    const lowerTail = item.id === "mochi-tail" && item.revision === "081c4bac3210f3bf13d81e3d258ae2b5af1ec4d8ba9cda5b033f08f54b2f0bde";
    const facing = mat4();
    const anchor = item.slot === "hat" ? "hat" : "back";
    return {
      meshes,
      animated: model.moving || model.hasShine,
      dispose,
      setColors(next) {
        colors = next;
        dirty = true;
      },
      update(elapsed, anchors, motion = true, camera) {
        const settings = colors.aura;
        if (settings) elapsed *= settings.speed / 100;
        const time = model.moving ? (motion ? elapsed % model.duration : Math.min(825, model.duration)) : 0;
        if (time !== jointTime) {
          const keys = model.keysAt;
          let hi = 0;
          while (hi < keys.length - 1 && keys[hi] < time) hi++;
          const lo = Math.max(0, hi - 1),
            ratio = keys[lo] === keys[hi] ? 0 : (time - keys[lo]) / (keys[hi] - keys[lo]);
          for (let j = 0; j < joints.length; j++) {
            const start = (lo * joints.length + j) * 16,
              end = (hi * joints.length + j) * 16;
            for (let k = 0; k < 16; k++)
              joints[j][k] = model.frames[start + k] + ratio * (model.frames[end + k] - model.frames[start + k]);
            if (lowerTail) joints[j][13] -= 2.25;
          }
          jointTime = time;
        }
        if (model.aura && settings) {
          // Retain the authored drift while spacing the particle origins independently.
          if (camera) for (let x=0; x<3; x++) for (let y=0; y<3; y++)
            facing[x*4+y] = camera[y*4+x];
          const spread = settings.spread/100, drift = settings.sway/100;
          for (let j=0; j<joints.length; j++) {
            const [x,z] = model.aura[j], local=joints[j], out=world[j];
            multiply(out, facing, local);
            for(let k=0;k<12;k++) out[k] *= settings.size/100;
            out[12] = x*spread + (local[12]-x)*drift;
            out[13] = local[13]+19;
            out[14] = z*spread + (local[14]-2-z)*drift;
          }
          for(let i=0;i<meshes.length;i++){
            const j=model.parts[i].joint, local=joints[j];
            meshes[i].opacity=settings.opacity/100;
            meshes[i].visible=model.aura[j][2] < settings.density/100 && Math.hypot(local[0],local[1],local[2])>.011;
          }
        } else for (let j = 0; j < joints.length; j++) multiply(world[j], anchors[anchor], joints[j]);
        const shine = motion && model.hasShine ? Math.floor((elapsed % 5000) / 45) - 2 : -100;
        recolor(shine > model.finalShineRow + 2 ? -100 : shine);
        return motion && (model.moving || model.hasShine);
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
