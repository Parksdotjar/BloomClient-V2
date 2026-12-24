import { loadCloakImage } from "../services/cloak-artwork";
import type { WingColors, WingRevision } from "../services/delight-wings";
import { boxMesh } from "./geometry";
import { mat4, multiply, transform } from "./math";
import { loadPackedModel } from "./packed-model";
import type { RigMatrices } from "./rig";

import {detailPlayback,type DetailClip} from "../services/cape-detail";
export type CloakClip = DetailClip & {
  atlasUrl: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  frameCount: number;
  fps: number;
  loop: boolean;
};
type CloakSelection = {
  kind: "cloak" | "elytra";
  texture: string | HTMLImageElement | HTMLCanvasElement;
  animation?: CloakClip | null;
};
export type CosmeticSelection = CloakSelection | { kind: "model"; item: WingRevision; colors: WingColors };
export type CosmeticMesh = {
  geometry: { vertices: Float32Array; indices: Uint16Array | Uint32Array };
  matrix: Float32Array;
  texture: TexImageSource;
  layer: "opaque" | "cutout" | "outer";
  doubleSided?: boolean;
  opacity?: number;
  packed?: boolean;
  uvTransform?: Float32Array;
  tint?: Float32Array;
  textureVersion?: number;
  visible?: boolean;
};
export type CosmeticScene = {
  meshes: readonly CosmeticMesh[];
  animated: boolean;
  update(timeMs: number, anchors: RigMatrices, motion?: boolean, camera?: Float32Array): boolean;
  setColors?(colors: WingColors): void;
  dispose(): void;
};

const cloak = boxMesh([0, -8, 0.5], [10, 16, 1], [0, 0], [10, 16, 1], 64, 32);
// Front and back share a single full-resolution image. Clamp the thin edges.
const detailFace=boxMesh([0,-8,.5],[10,16,1],[0,0],[10,16,1],1,1);
for(let i=0;i<24;i++){
  const v=detailFace.vertices, offset=i*8+6;
  const x=v[offset],y=v[offset+1];
  v[offset]=i<4?(x-1)/10:i<8?(x-12)/10:i<12?0:i<16?1:(x-(i<20?1:11))/10;
  v[offset+1]=i<16?(y-1)/16:i<20?0:1;
}
const fin = boxMesh([-5, -10, -1], [12, 22, 4], [22, 0], [10, 20, 2], 64, 32);
const mirrorFin = boxMesh([5, -10, -1], [12, 22, 4], [22, 0], [10, 20, 2], 64, 32, true);
function finBind(side: 1 | -1) {
  const root = transform(mat4(), side * 5, 0, 0, Math.PI / 12);
  return multiply(root, root, transform(mat4(), 0, 0, 0, 0, side * 0.01, (side * Math.PI) / 12));
}
const finBinds = [finBind(1), finBind(-1)];

function canonicalSize(w: number, h: number) {
  if (w > 0 && w === 2 * h) return [w, h];
  const scale = w * 17 === h * 22 ? w / 22 : w * 11 === h * 23 ? w / 46 : 0;
  if (!scale) throw new Error("Unsupported cloak texture size.");
  return [Math.round(64 * scale), Math.round(32 * scale)];
}
function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}
const size = (image: HTMLImageElement | HTMLCanvasElement) =>
  image instanceof HTMLImageElement ? [image.naturalWidth, image.naturalHeight] : [image.width, image.height];

async function loadCloak(selection: CloakSelection, signal: AbortSignal): Promise<CosmeticScene> {
  const original =
    typeof selection.texture === "string" ? await loadCloakImage(selection.texture, signal) : selection.texture;
  signal.throwIfAborted();
  const [w, h] = size(original),
    [width, height] = canonicalSize(w, h);
  let still: HTMLImageElement | HTMLCanvasElement = original;
  if (w !== width || h !== height) {
    still = surface(width, height);
    still.getContext("2d")!.drawImage(original, 0, 0);
  }
  const geometry = selection.kind === "cloak" ? [cloak] : [fin, mirrorFin];
  const uv = new Float32Array([1, 1, 0, 0]);
  const stillMeshes: CosmeticMesh[] = geometry.map((part) => ({
    geometry: part,
    matrix: mat4(),
    texture: still,
    layer: "outer",
    doubleSided: true,
  }));
  const clip = selection.animation;
  let atlas: HTMLImageElement | undefined;
  if (
    clip &&
    clip.frameCount > 1 &&
    clip.frameCount <= 120 &&
    clip.fps > 0 &&
    clip.fps <= 30 &&
    clip.frameWidth === w &&
    clip.frameHeight === h &&
    clip.columns * clip.rows >= clip.frameCount
  ) {
    try {
      const image = await loadCloakImage(clip.atlasUrl, signal);
      if (image.naturalWidth === clip.columns * w && image.naturalHeight === clip.rows * h) atlas = image;
    } catch {
      /* The authored still also works independently when the animation asset is missing. */
    }
    signal.throwIfAborted();
  }
  // Keep typical atlases on the GPU and move the UV window. For unusually tall/wide sheets,
  // stream only the selected frame so the texture fits baseline WebGL2 limits.
  const tiled =
    atlas && (atlas.naturalWidth > 2048 || atlas.naturalHeight > 2048 || w !== width || h !== height)
      ? surface(width, height)
      : undefined;
  const pixels = tiled?.getContext("2d");
  const animated = atlas
    ? stillMeshes.map((mesh) => ({ ...mesh, texture: tiled ?? atlas!, uvTransform: uv, visible: false }))
    : [];
  const meshes = [...stillMeshes, ...animated];
  const hd=clip&&atlas&&selection.kind==="cloak"&&(clip.detailUrl||clip.detail)&&
    clip.detailWidth&&clip.detailWidth<=1280&&clip.detailHeight===clip.detailWidth*8/5
    ? surface(clip.detailWidth,clip.detailHeight):undefined;
  const high:CosmeticMesh|undefined=hd?{geometry:detailFace,matrix:stillMeshes[0].matrix,
    texture:hd,layer:"outer",doubleSided:true,visible:false,textureVersion:0}:undefined;
  if(high)meshes.push(high);
  const bitmap=hd?.getContext("bitmaprenderer");
  const playback=hd&&high&&clip?detailPlayback(clip,frame=>{
    if(bitmap) bitmap.transferFromImageBitmap(frame);
    else {
      const ctx=hd.getContext("2d")!;
      ctx.clearRect(0,0,hd.width,hd.height);
      ctx.drawImage(frame,0,0);
    }
    high.textureVersion=(high.textureVersion??0)+1;
  }):undefined;
  let previous = -2,
    started: number | undefined,
    version = 0;
  return {
    meshes,
    animated: !!atlas,
    update(time, anchors, motion = true) {
      for (let i = 0; i < stillMeshes.length; i++) {
        if (selection.kind === "elytra") multiply(stillMeshes[i].matrix, anchors.elytra, finBinds[i]);
        else stillMeshes[i].matrix.set(anchors.cape);
      }
      if (!atlas || !clip) return false;
      started ??= time;
      const tick = Math.max(0, Math.floor(((time - started) * clip.fps) / 1000));
      const index = motion ? (clip.loop ? tick % clip.frameCount : Math.min(tick, clip.frameCount - 1)) : -1;
      if (index !== previous) {
        previous = index;
        for (const mesh of stillMeshes) mesh.visible = index < 0;
        for (const mesh of animated) mesh.visible = index >= 0;
        if (index >= 0) {
          const x = index % clip.columns,
            y = Math.floor(index / clip.columns);
          if (tiled && pixels) {
            pixels.clearRect(0, 0, width, height);
            pixels.drawImage(atlas, x * w, y * h, w, h, 0, 0, w, h);
            version++;
            for (const mesh of animated) mesh.textureVersion = version;
          } else {
            uv[0] = 1 / clip.columns;
            uv[1] = 1 / clip.rows;
            uv[2] = x / clip.columns;
            uv[3] = y / clip.rows;
          }
        }
      }
      if(playback&&high){
        if(motion)playback.show(index);
        high.visible=motion&&playback.ready;
        animated[0].visible=motion&&!high.visible;
      }
      return motion && (clip.loop || tick < clip.frameCount - 1);
    },
    dispose() {
      playback?.dispose();
    },
  };
}

export async function loadCosmetics(selection: CosmeticSelection, signal: AbortSignal): Promise<CosmeticScene> {
  signal.throwIfAborted();
  return selection.kind === "model"
    ? loadPackedModel(selection.item, selection.colors, signal)
    : loadCloak(selection, signal);
}
