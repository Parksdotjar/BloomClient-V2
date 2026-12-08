import {
  BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearSRGBColorSpace, Matrix4, Mesh,
  NearestFilter, NoColorSpace,
} from "three";
import { cosmeticDaylightMaterial } from "../services/cosmetic-daylight";
import { cosmeticShade } from "../services/cosmetic-shading";
import { readWingRuntime, type Tint, type WingColors, type WingRevision } from "../services/delight-wings";

function wingGeometry(data: number[]) {
  const points: number[] = [], normals: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i < data.length; i += 8) {
    points.push(data[i], data[i + 1], data[i + 2]);
    normals.push(data[i + 3], data[i + 4], data[i + 5]);
    uv.push(data[i + 6], 1 - data[i + 7]);
    if (i % 32 === 0) {
      const start = i / 8;
      indices.push(start, start + 1, start + 3, start + 1, start + 2, start + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new BufferAttribute(Float32Array.from(points), 3));
  geometry.setAttribute("normal", new BufferAttribute(Float32Array.from(normals), 3));
  geometry.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2));
  return geometry;
}

export type WornModel = Awaited<ReturnType<typeof loadPreviewModel>>;

export async function loadPreviewModel(revision: WingRevision, signal: AbortSignal) {
  const { model, files } = await readWingRuntime(revision, signal);
  signal.throwIfAborted();
  const group = new Group();
  const resources: {dispose(): void}[] = [];
  function dispose() {
    group.removeFromParent();
    resources.forEach(resource => resource.dispose());
  }
  try {
    const textures = new Map<string, CanvasTexture>();
    for (const path of new Set(model.batches.map(batch => batch.texture))) {
      const image = await createImageBitmap(new Blob([new Uint8Array(files[path])], { type: "image/png" }));
      const surface = document.createElement("canvas");
      try {
        signal.throwIfAborted();
        surface.width = image.width; surface.height = image.height;
        surface.getContext("2d")!.drawImage(image, 0, 0);
      } finally { image.close(); }
      const texture = new CanvasTexture(surface);
      texture.colorSpace = NoColorSpace;
      texture.magFilter = texture.minFilter = NearestFilter;
      texture.generateMipmaps = false;
      textures.set(path, texture); resources.push(texture);
    }
    const materials = new Map<string, {
      finish: ReturnType<typeof cosmeticDaylightMaterial>; tint: Tint | "fixed"; shade?: number; base: number; shineRow?: number;
    }>();
    const bodies = model.batches.map(batch => {
      const key = [batch.texture, batch.tint, batch.color, batch.shineRow].join(":");
      if (!materials.has(key)) {
        const finish = cosmeticDaylightMaterial(textures.get(batch.texture)!, batch.color);
        materials.set(key, { finish, tint: batch.tint, shade: batch.color ? parseInt(batch.color.slice(1),16) : undefined,
          base: batch.tint === "fixed" ? 0 : parseInt((revision.defaults[batch.tint] ?? "#ffffff").slice(1),16), shineRow: batch.shineRow });
        resources.push(finish);
      }
      const geometry = wingGeometry(batch.vertices);
      const mesh = new Mesh(geometry, materials.get(key)!.finish);
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      group.add(mesh); resources.push(geometry);
      return { mesh, joint: batch.matrix };
    });
    const first = model.frames[0].matrices;
    const jointAnimated = model.frames.some(frame => frame.matrices.some((matrix, i) =>
      matrix.some((value, axis) => value !== first[i][axis])));
    const shineAnimated = model.batches.some(batch => batch.shineRow !== undefined && batch.tint !== "fixed");
    const matrices = first.map(data => new Matrix4().fromArray(data));
    for (const { mesh, joint } of bodies) mesh.matrix.copy(matrices[joint]);
    let lastTime = NaN, lastShine = NaN, lastColors: WingColors | undefined;
    return { group, dispose, animated: jointAnimated || shineAnimated,
      update(elapsed: number, palette: WingColors, motion: boolean) {
        const time = motion && model.duration > 0 ? elapsed % model.duration : Math.min(825, model.duration);
        if (jointAnimated && time !== lastTime) {
          const upper = model.frames.findIndex(frame => frame.time >= time);
          const b = model.frames[upper < 0 ? model.frames.length - 1 : upper];
          const a = upper > 0 ? model.frames[upper - 1] : b;
          const ratio = b.time > a.time ? (time - a.time) / (b.time - a.time) : 0;
          for (let joint = 0; joint < matrices.length; joint++) {
            const out = matrices[joint].elements, from = a.matrices[joint], to = b.matrices[joint];
            for (let axis = 0; axis < 16; axis++) out[axis] = from[axis] + ratio * (to[axis] - from[axis]);
          }
          for (const { mesh, joint } of bodies) {
            mesh.matrix.copy(matrices[joint]);
            mesh.matrixWorldNeedsUpdate = true;
          }
        }
        lastTime = time;
        const shineCenter = motion && shineAnimated ? Math.floor(elapsed % 5000 / 45) - 2 : -100;
        if (palette === lastColors && shineCenter === lastShine) return;
        for (const { finish, tint, shade, base, shineRow } of materials.values()) {
          if (tint === "fixed") continue;
          const chosen = parseInt((palette[tint] ?? "#ffffff").slice(1), 16);
          const distance = shineRow === undefined ? 3 : Math.abs(shineRow - shineCenter);
          const shine = distance === 0 ? .23 : distance === 1 ? .14 : distance === 2 ? .07 : 0;
          finish.uniforms.tint.value.setHex(shade === undefined ? chosen : cosmeticShade(chosen, base, shade, shine), LinearSRGBColorSpace);
        }
        lastColors = palette; lastShine = shineCenter;
      },
    };
  } catch (error) { dispose(); throw error; }
}
