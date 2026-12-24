import { DelightPlayerPreview, type PlayerPreviewProps } from "./DelightPlayerPreview";

export type CapeAnimation = import("../services/cape-detail").DetailClip & { atlasUrl: string; frameCount: number; columns: number; rows: number; frameWidth: number; frameHeight: number; fps: number; loop: boolean };

export function CapePreview(props: PlayerPreviewProps) {
  return <DelightPlayerPreview {...props}/>;
}

export function LockerSkinPreview(props: PlayerPreviewProps) {
  return <aside className="locker-detail locker-skin-preview" aria-label="Current skin preview">
    <DelightPlayerPreview equippedStage focus="body" front {...props}/>
  </aside>;
}
