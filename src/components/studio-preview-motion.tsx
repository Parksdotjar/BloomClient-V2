import { useEffect, useRef } from "react";
import { createDelightViewer } from "../delight-render/viewer";
import { PreviewPauseButton, useCharacterPreviewControls } from "./CharacterPreviewControls";

export function useStudioPreviewMotion() {
  const { mode, paused, togglePause } = useCharacterPreviewControls();
  const renderer = useRef<ReturnType<typeof createDelightViewer> | null>(null);
  useEffect(() => {
    renderer.current?.setMotion(mode);
    renderer.current?.setPaused(paused);
  }, [mode, paused]);
  return {
    button: <PreviewPauseButton paused={paused} onToggle={togglePause}/>,
    create(canvas: HTMLCanvasElement, skin: HTMLCanvasElement|string) {
      canvas.style.width="100%";canvas.style.height="300px";
      const viewer=createDelightViewer(canvas,{framing:"studio",focus:"back",mode,paused});
      renderer.current=viewer;
      return {
        ready: viewer.setSkin(skin,"auto"),
        cloak(image: HTMLImageElement, elytra: boolean) {
          return viewer.setCosmetics([{kind:elytra?"elytra":"cloak",texture:image}]);
        },
        dispose(){renderer.current=null;viewer.dispose();}
      };
    }
  };
}
