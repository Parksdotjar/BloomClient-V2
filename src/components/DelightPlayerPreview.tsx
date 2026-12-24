import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createDelightViewer } from "../delight-render/viewer";
import type { CosmeticSelection } from "../delight-render/cosmetics";
import { wardrobe as wardrobePanel } from "../services/locker-panels";
import { playerSkin, skinKey } from "../services/player-skin";
import { wingThumbnail, type WingColors, type WingRevision } from "../services/delight-wings";
import { PreviewPauseButton, useCharacterPreviewControls } from "./CharacterPreviewControls";
import type { CapeAnimation } from "./CapePreview";

type Gear = { item: WingRevision; colors: WingColors };
export type PlayerPreviewProps = {
  skinTexture?: string;
  skinUuid?: string;
  variant?: "classic" | "slim";
  front?: boolean;
  focus?: "body" | "head" | "back" | "shoulders" | "feet";
  motion?: boolean;
  equippedStage?: boolean;
  inspectionKey?: string;
  texture?: string;
  animation?: CapeAnimation | null;
  model?: Gear;
  additional?: Gear;
  fourth?: Gear;
  third?: Gear;
};

export function DelightPlayerPreview(props: PlayerPreviewProps) {
  // A different account gets a clean canvas even while its wardrobe is pending.
  return <PlayerCanvas key={skinKey(props.skinUuid ?? "")} {...props} />;
}

function PlayerCanvas(props: PlayerPreviewProps) {
  const {
    skinTexture,
    skinUuid,
    variant,
    front = false,
    focus = "back",
    motion = true,
    model,
    additional,
    fourth,
    third,
    texture,
    animation,
  } = props;
  const { mode, fps, paused: userPaused, togglePause } = useCharacterPreviewControls();
  const paused = fps === 0 || userPaused;
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef<ReturnType<typeof createDelightViewer> | null>(null);
  const loads = useRef<{ skin?: Promise<void>; gear?: Promise<void> }>({});
  const prior = useRef(props.inspectionKey);
  const facing = useRef({ front, turning: false });
  const outgoing = useRef<HTMLCanvasElement | undefined>(undefined);
  const [graphicsFailed, setGraphicsFailed] = useState(false);
  const [assetState, setAssetState] = useState<"loading" | "ready" | "error">("loading");
  const [skinState, setSkinState] = useState<"loading" | "ready" | "fallback" | "error">("loading");
  const wardrobe = wardrobePanel.useValue(!skinTexture && skinUuid ? skinUuid : null);
  const waitingForSkin = !!skinUuid && !skinTexture && !wardrobe.value && !wardrobe.error;
  const sourceTexture = skinTexture ?? wardrobe.value?.currentSkin?.texture;
  const armModel = variant ?? wardrobe.value?.currentSkin?.variant;
  const framing = model ? "model" : "player";
  const initial = useRef({ front, focus, mode, paused, framing: framing as "model" | "player" });
  const current = useRef(props);
  current.current = props;

  useEffect(() => {
    try {
      target.current = createDelightViewer(canvas.current!, {
        ...initial.current,
        onError: () => setGraphicsFailed(true),
      });
      setGraphicsFailed(false);
    } catch {
      setGraphicsFailed(true);
      return;
    }
    return () => {
      target.current?.dispose();
      target.current = null;
    };
  }, []);
  // When a back item first opens, turn the live character to show it.
  // Dragging immediately takes over. Swapping on the same side preserves
  // the player's angle and zoom, including a turn still in progress.
  const inspecting = props.inspectionKey !== undefined;
  useLayoutEffect(() => {
    const viewer = target.current, live = canvas.current;
    if (!inspecting || !viewer || !live || (facing.current.front === front && !facing.current.turning)) return;
    facing.current = { front, turning: true };
    const goal = front ? -0.35 : Math.PI - 0.18;
    const start = viewer.getView().yaw;
    const delta = Math.atan2(Math.sin(goal - start), Math.cos(goal - start));
    const began = performance.now();
    const stop = () => {
      facing.current.turning = false;
      viewer.setTransition();
      live.removeEventListener("pointerdown", stop);
    };
    if (motion && !paused && !graphicsFailed) {
      live.addEventListener("pointerdown", stop);
      viewer.setTransition(time => {
        const t = Math.max(0, Math.min(1, (time - began) / 320));
        viewer.setView({ yaw: start + delta * t * t * (3 - 2 * t) });
        if (t === 1) stop();
        return t < 1;
      });
    } else {
      viewer.setView({ yaw: goal });
      stop();
    }
    return () => {
      viewer.setTransition();
      live.removeEventListener("pointerdown", stop);
    };
  }, [inspecting, front, motion, paused, graphicsFailed]);
  useLayoutEffect(() => {
    const viewer = target.current, live = canvas.current;
    const previous = prior.current;
    prior.current = props.inspectionKey;
    if (!viewer || !live || !props.inspectionKey || previous === props.inspectionKey) return;
    if (motion && !graphicsFailed && previous !== "rest" && props.inspectionKey !== "rest") {
      const still = viewer.copyFrame();
      if (still) {
        still.className = "ch-player-still";
        still.setAttribute("aria-hidden", "true");
        live.after(still);
        // The preview scheduler suspends transparent canvases. A composited
        // filter leaves it active while the new model and framing are drawn.
        live.style.filter = "opacity(0)";
        outgoing.current = still;
      }
    }
    return () => {
      outgoing.current?.remove();
      outgoing.current = undefined;
      live.style.removeProperty("filter");
    };
  }, [props.inspectionKey, motion, graphicsFailed]);
  useEffect(() => {
    target.current?.setFraming(framing);
  }, [framing]);
  useEffect(() => {
    target.current?.setFocus(focus);
  }, [focus]);
  useEffect(() => {
    target.current?.setMotion(mode);
  }, [mode]);
  useEffect(() => {
    target.current?.setFrameRate(fps);
  }, [fps]);
  useEffect(() => {
    target.current?.setPaused(paused);
  }, [paused]);
  useEffect(() => {
    target.current?.setCosmeticMotion(motion);
  }, [motion]);

  useEffect(() => {
    const viewer = target.current;
    if (!viewer || waitingForSkin) return;
    let live = true;
    setSkinState("loading");
    const load = async () => {
      const source = sourceTexture ?? (skinUuid ? await playerSkin(skinUuid) : undefined);
      if (!live) return;
      await viewer.setSkin(source, armModel ?? "auto", skinUuid ? skinKey(skinUuid) : undefined);
      if (live) setSkinState(source ? "ready" : "fallback");
    };
    loads.current.skin = load().catch(() => {
      if (live) setSkinState("error");
    });
    return () => {
      live = false;
    };
  }, [sourceTexture, skinUuid, armModel, waitingForSkin]);

  useEffect(() => {
    const viewer = target.current;
    if (!viewer) return;
    let live = true;
    const selected = current.current;
    const gear: CosmeticSelection[] = [];
    if (selected.model) gear.push({ kind: "model", ...selected.model });
    if (selected.additional) gear.push({ kind: "model", ...selected.additional });
    if (selected.third) gear.push({ kind: "model", ...selected.third });
    if (selected.fourth) gear.push({ kind: "model", ...selected.fourth });
    if (selected.texture) gear.push({ kind: "cloak", texture: selected.texture, animation: selected.animation });
    setAssetState("loading");
    viewer.setVisible(true);
    loads.current.gear = viewer
      .setCosmetics(gear, selected.motion ?? true)
      .then(() => {
        if (!live) return;
        if (current.current.model) viewer.setColors(0, current.current.model.colors);
        if (current.current.fourth) viewer.setColors(3, current.current.fourth.colors);
        if (current.current.third) viewer.setColors(2, current.current.third.colors);
        if (current.current.additional) viewer.setColors(1, current.current.additional.colors);
        setAssetState("ready");
      })
      .catch(() => {
        if (!live) return;
        if (selected.model) viewer.setVisible(false);
        setAssetState("error");
      });
    return () => {
      live = false;
    };
  }, [
    model?.item.id,
    model?.item.revision,
    fourth?.item.id, fourth?.item.revision,
    third?.item.id,
    third?.item.revision,
    additional?.item.id,
    additional?.item.revision,
    texture,
    animation?.atlasUrl,
    animation?.detailUrl,
    animation?.detailHash,
    animation?.columns,
    animation?.rows,
    animation?.frameCount,
    animation?.frameWidth,
    animation?.frameHeight,
    animation?.fps,
    animation?.loop,
  ]);
  useEffect(() => {
    if (model) target.current?.setColors(0, model.colors);
    if (fourth) target.current?.setColors(3, fourth.colors);
    if (third) target.current?.setColors(2, third.colors);
    if (additional) target.current?.setColors(1, additional.colors);
  }, [model?.colors, additional?.colors, third?.colors, fourth?.colors]);

  useEffect(() => {
    const still = outgoing.current, live = canvas.current;
    if (!still || !live) return;
    let cancelled = false, frame = 0;
    let incoming: Animation | undefined, leaving: Animation | undefined;
    // Hold the previous pose until the new assets are ready to draw.
    void Promise.all([loads.current.skin, loads.current.gear]).then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        const timing = { duration: 180, easing: "ease-in-out" };
        live.style.removeProperty("filter");
        incoming = live.animate([{ filter: "opacity(0)" }, { filter: "opacity(1)" }], timing);
        leaving = still.animate([{ opacity: 1 }, { opacity: 0 }], timing);
        leaving.onfinish = () => {
          still.remove();
          if (outgoing.current === still) outgoing.current = undefined;
        };
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      incoming?.cancel();
      leaving?.cancel();
    };
  }, [props.inspectionKey, motion, graphicsFailed]);

  const failed = graphicsFailed || assetState === "error";
  const label = model
    ? model.item.slot === "hat"
      ? "Live hat preview"
      : model.item.slot === "back"
        ? "Live back cosmetic preview"
        : model.item.slot === "aura" ? "Live aura preview" : model.item.slot === "buddy" ? "Live shoulder buddy preview" : "Live wing preview"
    : "Drag to rotate, scroll to zoom";
  const character = <canvas
    ref={canvas}
    width={320}
    height={430}
    aria-label={label}
    title="Drag to rotate, scroll to zoom"
    data-ready={!graphicsFailed && assetState === "ready"}
    data-skin={skinState === "ready"}
  />;
  const surface = (
    <div
      className={
        model
          ? props.equippedStage
            ? "wing-preview equipped-worn-surface"
            : "locker-preview wing-preview cosmetic-preview-surface"
          : "cape-preview"
      }
    >
      {inspecting ? <div className="ch-inspection-model">{character}</div> : character}
      {failed && model && <img alt={model.item.name} src={wingThumbnail(model.item)} />}
      {(failed || skinState === "error") && (
        <small role="status">
          {graphicsFailed ? "3D preview unavailable on this device" : "Preview unavailable"}
        </small>
      )}
      {!failed && skinState === "fallback" && skinUuid && <small role="status">Account skin unavailable</small>}
      {fps !== 0 && !graphicsFailed && (!model || assetState === "ready" || (inspecting && !failed)) && (
        <PreviewPauseButton paused={paused} onToggle={togglePause} />
      )}
    </div>
  );
  return props.equippedStage ? <div className="locker-preview cosmetic-preview-surface">{surface}</div> : surface;
}
