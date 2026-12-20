import { useEffect, useRef, useState } from "react";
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
  texture?: string;
  animation?: CapeAnimation | null;
  model?: Gear;
  additional?: Gear;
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
    third,
    texture,
    animation,
  } = props;
  const { mode, paused, togglePause } = useCharacterPreviewControls();
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef<ReturnType<typeof createDelightViewer> | null>(null);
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
    void load().catch(() => {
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
    if (selected.texture) gear.push({ kind: "cloak", texture: selected.texture, animation: selected.animation });
    setAssetState("loading");
    viewer.setVisible(true);
    void viewer
      .setCosmetics(gear, selected.motion ?? true)
      .then(() => {
        if (!live) return;
        if (current.current.model) viewer.setColors(0, current.current.model.colors);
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
    third?.item.id,
    third?.item.revision,
    additional?.item.id,
    additional?.item.revision,
    texture,
    animation?.atlasUrl,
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
    if (third) target.current?.setColors(2, third.colors);
    if (additional) target.current?.setColors(1, additional.colors);
  }, [model?.colors, additional?.colors, third?.colors]);

  const failed = graphicsFailed || assetState === "error";
  const label = model
    ? model.item.slot === "hat"
      ? "Live hat preview"
      : model.item.slot === "back"
        ? "Live back cosmetic preview"
        : model.item.slot === "buddy" ? "Live shoulder buddy preview" : "Live wing preview"
    : "Drag to rotate, scroll to zoom";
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
      <canvas
        ref={canvas}
        width={320}
        height={430}
        aria-label={label}
        title="Drag to rotate, scroll to zoom"
        data-ready={!graphicsFailed && assetState === "ready"}
        data-skin={skinState === "ready"}
      />
      {failed && model && <img alt={model.item.name} src={wingThumbnail(model.item)} />}
      {(failed || skinState === "error") && (
        <small role="status">
          {graphicsFailed ? "3D preview unavailable on this device" : "Preview unavailable"}
        </small>
      )}
      {!failed && skinState === "fallback" && skinUuid && <small role="status">Account skin unavailable</small>}
      {!graphicsFailed && (!model || assetState === "ready") && (
        <PreviewPauseButton paused={paused} onToggle={togglePause} />
      )}
    </div>
  );
  return props.equippedStage ? <div className="locker-preview cosmetic-preview-surface">{surface}</div> : surface;
}
