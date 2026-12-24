import { useLayoutEffect, useRef, useState } from "react";
import { Box3, PerspectiveCamera, Scene, Vector3 } from "three";
import type { WingColors, WingRevision } from "../services/delight-wings";
import { registerLockerCard } from "./locker-card-renderer";
import { loadPreviewModel, type WornModel } from "./wing-preview-model";

const pixelRatio = () => Math.min(2, window.devicePixelRatio || 1);

const bitmaps = new Map<string, HTMLCanvasElement>();
let pixels = 0;
window.addEventListener("bloom-clear-transient-caches", () => { bitmaps.clear(); pixels = 0; });

function remember(key: string, canvas: HTMLCanvasElement) {
  if (bitmaps.has(key) || canvas.width * canvas.height > 1024 * 1024) return;
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  const context = copy.getContext("2d");
  if (!context) return;
  context.drawImage(canvas, 0, 0);
  bitmaps.set(key, copy);
  pixels += copy.width * copy.height;
  for (const [old, image] of bitmaps) {
    if (pixels <= 4 * 1024 * 1024 && bitmaps.size <= 72) break;
    bitmaps.delete(old);
    pixels -= image.width * image.height;
  }
}

export default function ModelCard({ item, colors }: { item: WingRevision; colors: WingColors }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const palette = useRef(colors);
  palette.current = colors;
  const key = [item.revision, colors.left, colors.right, colors.trim, colors.rightOuter, colors.plunger, colors.sparkle].join("/");
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const fitKey = () => key + "/" + Math.round(canvas.clientWidth * pixelRatio()) + "x" + Math.round(canvas.clientHeight * pixelRatio());
    const cached = bitmaps.get(fitKey());
    if (cached) {
      canvas.width = cached.width;
      canvas.height = cached.height;
      canvas.getContext("2d")?.drawImage(cached, 0, 0);
      setReady(true);
      return;
    }
    setReady(false);
    const scene = new Scene(),
      camera = new PerspectiveCamera(35, 1, 1, 180);
    const center = new Vector3(),
      size = new Vector3();
    let model: WornModel | undefined;
    let card: ReturnType<typeof registerLockerCard>;
    try {
      card = registerLockerCard(canvas, (renderer) => {
        if (!model) return false;
        model.update(0, palette.current, false);
        renderer.render(scene, camera);
        return true;
      }, () => remember(fitKey(), canvas));
    } catch {
      return;
    }
    const fit = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const width = Math.round(w * pixelRatio()),
        height = Math.round(h * pixelRatio());
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      camera.aspect = w / h;
      const distance =
        (Math.max(size.y / 2, size.x / (2 * camera.aspect)) / Math.tan((camera.fov * Math.PI) / 360)) * 1.12 +
        size.z / 2;
      camera.position.copy(center);
      camera.position.z += (item.slot === "hat" || item.slot === "buddy" ? 1 : -1) * Math.max(5, distance);
      camera.lookAt(center);
      camera.updateProjectionMatrix();
      card.invalidate();
    };

    const resize = new ResizeObserver(fit);
    resize.observe(canvas);
    window.addEventListener("resize", fit);
    const request = new AbortController();
    void loadPreviewModel(item, request.signal)
      .then((asset) => {
        if (request.signal.aborted) {
          asset.dispose();
          return;
        }
        model = asset;
        // Show the curl in profile instead of looking down the tail.
        if (item.id === "mochi-tail") model.group.rotation.y = 0.78;
        scene.add(model.group);
        model.update(0, palette.current, false);
        const box = new Box3().setFromObject(model.group);
        box.getCenter(center);
        box.getSize(size);
        fit();
        setReady(true);
      })
      .catch(() => {});
    return () => {
      request.abort();
      resize.disconnect();
      window.removeEventListener("resize", fit);

      model?.dispose();
      card.dispose();
    };
  }, [item.id, item.revision, key]);
  return (
    <div className="wing-preview wing-card-preview">
      <canvas ref={ref} data-ready={ready} aria-label={item.name} />
    </div>
  );
}
