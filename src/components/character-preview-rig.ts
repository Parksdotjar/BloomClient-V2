import { Euler, Quaternion, Vector3, type Object3D } from "three";
import type { SkinObject } from "skinview3d";
import type { PreviewFrame } from "../services/character-motion";
import { hipDrop, shoulderInset } from "../delight-render/rig.ts";

// SkinObject's six parts are siblings. Rotate the upper four about the hips without moving the
// feet or changing their hierarchy (skinview3d owns UVs, slim widths and the outer layers).
export function bindPreviewRig(skin: SkinObject, backAttachments: Object3D[] = []) {
  const hip = new Vector3(0, -12, 0);
  const posedHip = hip.clone();
  const bind = (part: Object3D) => ({
    part, offset: part.position.clone().sub(hip), rotation: part.quaternion.clone(),
  });
  const head = bind(skin.head), left = bind(skin.leftArm), right = bind(skin.rightArm);
  const trunk = [bind(skin.body), head];
  skin.updateMatrix();
  const intoSkin = skin.matrix.clone().invert();
  const inverseSkinRotation = skin.quaternion.clone().invert();
  const equipment = backAttachments.map(part => ({
    part, offset: part.position.clone().applyMatrix4(intoSkin).sub(hip),
    rotation: inverseSkinRotation.clone().multiply(part.quaternion),
  }));
  const angles = new Euler(0, 0, 0, "YXZ");
  const torso = new Quaternion(), offset = new Quaternion();
  function placeArm(arm: typeof left, side: number, lift: number, pitch: number, roll: number, twist = 0) {
    arm.part.position.copy(arm.offset);
    // Keep the bare shoulder joined even when every sleeve texel is transparent.
    // The lower arm opens around its existing pivot while the inner shoulder overlaps
    // the chest by at most one tenth of a skin pixel. Off retains the exact bind pose.
    arm.part.position.x -= side * shoulderInset(side * roll);
    arm.part.position.y += lift;
    arm.part.position.applyQuaternion(torso).add(posedHip);
    arm.part.quaternion.copy(torso).multiply(arm.rotation)
      .multiply(offset.setFromEuler(angles.set(pitch, 0, roll)));
    if (twist) arm.part.rotateY(twist);
  }
  return {
    headAnchor: skin.head, bodyAnchor: skin.body,
    apply(pose: PreviewFrame["pose"]) {
      torso.setFromEuler(angles.set(pose.bodyPitch, pose.bodyYaw, pose.bodyRoll));
      const settle = pose.hipSettle ?? 0;
      posedHip.x = hip.x + (pose.hipShiftX ?? 0);
      posedHip.y = hip.y - settle - hipDrop(pose.bodyPitch, pose.bodyRoll, settle);
      for (const { part, rotation, offset: position } of trunk) {
        part.position.copy(position).applyQuaternion(torso).add(posedHip);
        part.quaternion.copy(torso).multiply(rotation);
      }
      head.part.quaternion.multiply(offset.setFromEuler(angles.set(pose.headPitch, pose.headYaw, pose.headRoll)));
      placeArm(left, 1, pose.shoulderLift, pose.leftArmX, pose.leftArmZ, pose.leftArmTwist);
      placeArm(right, -1, pose.shoulderLift, pose.rightArmX, pose.rightArmZ, pose.rightArmTwist);
      // Built-in cape and elytra are siblings of the skin in PlayerObject, so compose the
      // same chest motion in their parent space and retain the original cape tilt.
      for (const { part, rotation, offset: position } of equipment) {
        part.position.copy(position).applyQuaternion(torso).add(posedHip).applyMatrix4(skin.matrix);
        part.quaternion.copy(skin.quaternion).multiply(torso).multiply(rotation);
      }
    },
  };
}
