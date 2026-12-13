import { VerifiedMark } from "./CreatorIdentity";
import { useState, type ReactNode } from "react";
import { ArrowRightIcon, CaretLeftIcon, PersonArmsSpreadIcon, StackIcon } from "../launcher-icons";
import { CapeDisplay } from "./CapeDisplay";
import { CapePreview, type CapeAnimation } from "./CapePreview";
import { SegmentedControl } from "./SegmentedControl";
import "./shop-cloak-detail.css";

type DetailProps = {
  item: {
    id: string; name: string; textureUrl: string; animation?: CapeAnimation | null;
    partner?: { id: string; name: string } | null;
  };
  accountId?: string;
  motion: boolean;
  action: ReactNode;
  onBack: () => void;
  backLabel: string;
  onPartner: (id: string) => void;
};

export function ShopCloakDetail({ item, accountId, motion, action, onBack, backLabel, onPartner }: DetailProps) {
  const [preview, setPreview] = useState<"player" | "artwork">("player");
  const partner = item.partner;
  return <article className="cloak-inspector" aria-label={item.name}>
    <button type="button" className="cloak-inspector-back" onClick={onBack}><CaretLeftIcon size={16}/>{backLabel}</button>
    <div className="cloak-inspector-layout">
      <div className="cloak-inspector-info">
        <span className="cloak-inspector-type"><StackIcon size={16}/>Cloak</span>
        <h2>{item.name}</h2>
        {partner && <button type="button" className="cloak-inspector-credit" aria-label={`View ${partner.name}'s partner page`} onClick={() => onPartner(partner.id)}>
          By {partner.name}<VerifiedMark creator={partner}/><ArrowRightIcon size={14}/>
        </button>}
        <dl className="cloak-inspector-specs">
          <div><dt>Availability</dt><dd>Free in Shop</dd></div>
          <div><dt>Artwork</dt><dd>{(item.animation?.frameCount ?? 0) > 1 ? "Animated" : "Still"}</dd></div>
        </dl>
        {action}
      </div>
      <section className="cloak-inspector-stage cosmetic-preview-surface" aria-label="Cloak preview">
        <SegmentedControl className="cloak-preview-modes" label="Preview mode" value={preview} onChange={setPreview}
          options={[{ value: "player", label: "On player", icon: PersonArmsSpreadIcon }, { value: "artwork", label: "Cloak only", icon: StackIcon }]} />
        <div className="cloak-inspector-object">
          {preview === "player"
            ? <CapePreview skinUuid={accountId} texture={item.textureUrl} animation={item.animation} motion={motion}/>
            : <CapeDisplay texture={item.textureUrl} animation={item.animation} motion={motion} size="detail"/>}
        </div>
        {preview === "player" && <p className="cloak-inspector-hint">Drag to rotate · Scroll to zoom</p>}
      </section>
    </div>
  </article>;
}
