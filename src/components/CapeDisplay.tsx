import { useEffect, useRef } from "react";
import {detailPlayback} from "../services/cape-detail";
import type { CapeAnimation } from "./CapePreview";
import { startVisibleInterval } from "../services/foreground-work";
import { loadCloakImage } from "../services/cloak-artwork";

type Props = {
  texture?: string;
  animation?: CapeAnimation | null;
  motion?: boolean;
  size?: "card" | "detail";
};

export function CapeDisplay({ texture, animation, motion = true, size = "card" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const output = canvas.current;
    if (!output || !texture) return;
    const request = new AbortController();
    let stopAnimation: (() => void) | undefined;
    const hd=motion&&animation?.detailUrl&&size==="detail"?detailPlayback(animation,frame=>{
      context.clearRect(0,0,output.width,output.height);
      context.imageSmoothingEnabled=true;
      context.imageSmoothingQuality="high";
      context.drawImage(frame,0,0,output.width,output.height);
    }):undefined;
    const context = output.getContext("2d")!;
    const draw = (source: CanvasImageSource, frameX: number, frameY: number, frameWidth: number, frameHeight: number) => {
      if (request.signal.aborted||hd?.ready) return;
      const unitX = frameWidth / 64;
      const unitY = frameHeight / 32;
      context.clearRect(0, 0, output.width, output.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(source, frameX + unitX, frameY + unitY, unitX * 10, unitY * 16, 0, 0, output.width, output.height);
    };

    void loadCloakImage(texture, request.signal).then(still => draw(still, 0, 0, still.width, still.height)).catch(() => undefined);
    if (motion && animation) {
      void loadCloakImage(animation.atlasUrl, request.signal).then(atlas => {
        if (request.signal.aborted) return;
        const started = performance.now();
        let previous = -1;
        stopAnimation = startVisibleInterval(() => {
          const elapsed = Math.floor((performance.now() - started) / 1000 * animation.fps);
          const index = animation.loop ? elapsed % animation.frameCount : Math.min(elapsed, animation.frameCount - 1);
          if (index === previous) return;
          previous = index;
          hd?.show(index);
          draw(atlas, (index % animation.columns) * animation.frameWidth, Math.floor(index / animation.columns) * animation.frameHeight, animation.frameWidth, animation.frameHeight);
        }, 1000 / Math.min(animation.fps, 30));
      }).catch(() => undefined);
    }
    return () => { request.abort(); hd?.dispose(); stopAnimation?.(); };
  }, [texture, animation, motion, size]);

  return <div className={`cape-display ${size}`} aria-hidden="true">
    <div className="cape-display-shadow" />
    <div className="cape-display-object">
      <canvas ref={canvas} width="300" height="480" />
      <span className="cape-display-edge" />
      <span className="cape-display-bottom" />
    </div>
  </div>;
}
