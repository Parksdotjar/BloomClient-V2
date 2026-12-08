import assert from "node:assert/strict";
import { test } from "node:test";
import { Group, Matrix4, Vector3 } from "three";
import { PlayerObject } from "skinview3d/libs/model.js";
import { bindPreviewRig } from "../src/components/character-preview-rig.ts";
import { CharacterMotionClock } from "../src/services/character-motion.ts";

const rest = { bodyPitch: 0, bodyYaw: 0, bodyRoll: 0, headPitch: 0, headYaw: 0, headRoll: 0, leftArmX: 0, rightArmX: 0, leftArmZ: 0, rightArmZ: 0, shoulderLift: 0 };
const moving = { bodyPitch: .012, bodyYaw: -.021, bodyRoll: .015, headPitch: -.13, headYaw: .22, headRoll: -.025, leftArmX: .011, rightArmX: -.016, leftArmZ: .03, rightArmZ: -.03, shoulderLift: .625 };

function close(a, b, message) {
  assert.ok(a.elements.every((value, i) => Math.abs(value - b.elements[i]) < 1e-8), message);
}

for (const variant of ["default", "slim"]) {
  test(variant + " rig keeps hats, backs, large wings, capes and elytra anchored, without moving either foot", () => {
    const player = new PlayerObject();
    const { skin, cape, elytra } = player;
    skin.modelType = variant;
    player.rotation.y = .37;
    const rig = bindPreviewRig(skin, [cape, elytra]);
    const hat = new Group(), wing = new Group();
    hat.position.set(0, 7.375, 0);
    wing.position.set(0, 1, -2);
    rig.headAnchor.add(hat);
    rig.bodyAnchor.add(wing);
    player.updateMatrixWorld(true);
    const relative = (anchor, item) => new Matrix4().copy(anchor.matrixWorld).invert().multiply(item.matrixWorld);
    const relatives = [[skin.head, hat],[skin.body, wing],[skin.body, cape],[skin.body, elytra]];
    const restOffsets = relatives.map(([parent, item]) => relative(parent, item));
    const objects = [skin.body, skin.head, skin.leftArm, skin.rightArm, skin.leftLeg, skin.rightLeg, hat, wing, cape, elytra];
    const restWorld = objects.map(part => part.matrixWorld.clone());

    rig.apply(moving);
    player.updateMatrixWorld(true);
    relatives.forEach(([parent, item], i) => close(relative(parent, item), restOffsets[i], "attachment offset changed"));
    close(skin.leftLeg.matrixWorld, restWorld[4], "left foot moved");
    close(skin.rightLeg.matrixWorld, restWorld[5], "right foot moved");
    assert.ok(!hat.matrixWorld.equals(restWorld[6]));
    assert.ok(!wing.matrixWorld.equals(restWorld[7]));
    const held = objects.map(part => part.matrixWorld.clone());
    for (let frame = 0; frame < 150; frame++) rig.apply(moving);
    player.updateMatrixWorld(true);
    objects.forEach((part, i) => close(part.matrixWorld, held[i], "held pose drifted"));

    rig.apply(rest);
    player.updateMatrixWorld(true);
    objects.forEach((part, i) => close(part.matrixWorld, restWorld[i], "neutral pose lost the bind transform"));
    assert.equal(skin.modelType, variant);
    assert.equal(skin.rightArm.innerLayer.scale.x, variant === "slim" ? 3 : 4);
  });

  test(variant + " breathing keeps bare shoulders joined and draws both hands inward between gestures", () => {
    const player = new PlayerObject();
    const { skin } = player;
    skin.modelType = variant;
    const clock = new CharacterMotionClock("normal", false, 527);
    const rig = bindPreviewRig(skin);
    const arms = [skin.leftArm, skin.rightArm];
    const indices = [1, -1];
    const bindShapes = arms.map(arm => [arm.innerLayer.scale.clone(), arm.outerLayer.scale.clone()]);
    skin.body.innerLayer.geometry.computeBoundingBox();
    const torsoHalfWidth = skin.body.innerLayer.geometry.boundingBox.max.x;
    let high, low;
    for (let t = 0; t <= 500000; t += 75) {
      const { pose, gesture } = clock.update(t, 0);
      if (gesture !== null) continue;
      skin.setOuterLayerVisible(t % 150 === 0);
      rig.apply(pose);
      player.updateMatrixWorld(true);
      const fromWorld = skin.body.matrixWorld.clone().invert();
      const sample = { lift: pose.shoulderLift, heights: [], spread: [] };
      for (const [i, arm] of arms.entries()) {
        const layer = arm.innerLayer;
        const intoBody = new Matrix4().multiplyMatrices(fromWorld, layer.matrixWorld);
        const intoArm = intoBody.clone().invert();
        layer.geometry.computeBoundingBox();
        // Check a patch of actual bare skin just inside the solid chest. Overlapping
        // transparent sleeve envelopes cannot satisfy this contact requirement.
        for (const y of [4.9, 5.6]) for (const z of [-1.2, 1.2]) {
          const contact = new Vector3(indices[i] * (torsoHalfWidth - .04), y, z).applyMatrix4(intoArm);
          assert.ok(layer.geometry.boundingBox.containsPoint(contact), "bare shoulder separated from chest");
        }
        for (const y of [-.5, -.25]) for (const z of [-.5, .5]) {
          const forearm = new Vector3(-indices[i] * .5, y, z).applyMatrix4(intoBody);
          assert.ok(indices[i] * forearm.x >= torsoHalfWidth, "solid forearm crosses the torso");
        }
        const wrist = new Vector3(0, -.5, 0).applyMatrix4(intoBody);
        sample.spread.push(indices[i] * wrist.x);
        const shoulder = new Vector3().setFromMatrixPosition(arm.matrixWorld).applyMatrix4(fromWorld);
        sample.heights.push(shoulder.y);
        assert.ok(bindShapes[i][0].equals(layer.scale) && bindShapes[i][1].equals(arm.outerLayer.scale));
      }
      if (!high || sample.lift > high.lift) high = sample;
      if (!low || sample.lift < low.lift) low = sample;
    }
    for (let i = 0; i < 2; i++) {
      assert.ok(high.heights[i] - low.heights[i] > .70, "shoulder lift disappeared");
      assert.ok(low.spread[i] - high.spread[i] > .65, "inhale lost the hand's inward motion");
    }
    assert.ok(Math.abs(high.heights[0] - high.heights[1]) < 1e-7);
  });
}
