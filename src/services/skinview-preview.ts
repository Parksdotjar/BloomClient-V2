import type { SkinViewer } from "skinview3d";
import type { Material, Mesh } from "three";
import { bindPreviewRig } from "../components/character-preview-rig";
import { createCharacterPreview, type CharacterMotionMode, type PreviewFrame } from "./character-motion";

/** SkinViewer stays renderPaused for its lifetime; this clock owns every rendered frame. */
export function attachSkinviewMotion(
  viewer: SkinViewer, label: string, mode: CharacterMotionMode, paused: boolean,
  advanceCosmetic?: (frame: PreviewFrame) => void,
) {
  const player = viewer.playerObject;
  const rig = bindPreviewRig(player.skin, [player.cape, player.elytra]);
  const clock = createCharacterPreview({
    canvas: viewer.canvas, getAzimuth: () => viewer.controls.getAzimuthalAngle(), label, mode, paused,
    draw(frame) {
      rig.apply(frame.pose);
      advanceCosmetic?.(frame);
      const controls = viewer.controls;
      // OrbitControls r156 damps per update. Keep its 60 Hz decay at a lower draw rate,
      // while pointer handlers retain the original input sensitivity.
      const damping = controls.dampingFactor;
      if (controls.enableDamping && frame.deltaMs > 0) {
        controls.dampingFactor = 1 - (1 - damping) ** (frame.deltaMs * .06);
      }
      controls.update();
      controls.dampingFactor = damping;
      viewer.render();
    },
  });
  const invalidate = () => clock.invalidate();
  viewer.controls.addEventListener("change", invalidate);
  return {
    clock,
    dispose() {
      viewer.controls.removeEventListener("change", invalidate);
      clock.dispose();
    },
  };
}

// SkinViewer disposes its skin/cape textures and renderer. Its per-player scene geometry,
// materials and composer's offscreen render targets are also owned by this one viewer.
export function disposeSkinview(viewer: SkinViewer) {
  const materials = new Set<Material>();
  viewer.playerObject.traverse(node => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    if (Array.isArray(mesh.material)) mesh.material.forEach(material => materials.add(material));
    else materials.add(mesh.material);
  });
  viewer.composer.dispose();
  viewer.fxaaPass.material.dispose();
  viewer.dispose();
  materials.forEach(material => material.dispose());
  // React can replay mount effects on a still-connected canvas; release the final context on removal.
  queueMicrotask(() => { if (!viewer.canvas.isConnected) viewer.renderer.forceContextLoss(); });
}
