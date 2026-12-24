import { lazy, Suspense, useMemo } from "react";
import { type WingColors, type WingRevision, wingThumbnail } from "../services/delight-wings";
import type { CapeAnimation } from "./CapePreview";
import { DelightPlayerPreview } from "./DelightPlayerPreview";

const ModelCard = lazy(() => import("./ModelCard"));
type Gear = { item: WingRevision; colors: WingColors };
export type WornPreviewProps = Gear & {
  motion: boolean;
  accountId?: string;
  cosmeticOnly?: boolean;
  front?: boolean;
  skinTexture?: string;
  variant?: "classic" | "slim";
  additional?: Gear;
  capeTexture?: string;
  capeAnimation?: CapeAnimation | null;
};

export function WingPreview(props: WornPreviewProps) {
  const { item, colors, motion, accountId, skinTexture, variant, additional, front, capeTexture, capeAnimation } =
    props;
  const gear = useMemo(() => ({ item, colors }), [item, colors]);
  if (props.cosmeticOnly && item.slot === "aura") return <div className="wing-preview wing-card-preview"><img src={wingThumbnail(item)} alt={item.name} /></div>;
  if (props.cosmeticOnly)
    return (
      <Suspense
        fallback={
          <div className="wing-preview wing-card-preview">
            <img src={wingThumbnail(item)} alt={item.name} />
          </div>
        }
      >
        <ModelCard item={item} colors={colors} />
      </Suspense>
    );
  return (
    <DelightPlayerPreview
      model={gear}
      additional={additional}
      motion={motion}
      skinUuid={accountId}
      skinTexture={skinTexture}
      variant={variant}
      front={front ?? (item.slot === "hat" || item.slot === "aura" || item.slot === "buddy")}
      focus={front || item.slot === "aura" || item.slot === "buddy" ? "body" : item.slot === "hat" ? "head" : "back"}
      texture={capeTexture}
      animation={capeAnimation}
    />
  );
}
