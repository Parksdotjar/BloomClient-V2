import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { Matrix3, Matrix4, PerspectiveCamera, Vector3 } from "three";
import { OBB } from "three/examples/jsm/math/OBB.js";
import { PlayerObject, SkinObject } from "skinview3d/libs/model.js";
import { bindPreviewRig } from "../src/components/character-preview-rig.ts";

const bundle = await build({ stdin: { contents: `
  export * from "./src/services/character-gestures";
  export * from "./src/delight-render/geometry";
  export * from "./src/delight-render/rig";
`, resolveDir: process.cwd() }, bundle: true, write: false, format: "esm", platform: "node" });
const { applyCharacterGesture, characterGestures, createRig, skinLayout } =
  await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64"));

const radians = Math.PI / 180;
function breathingPose(amount, sway) {
  const arm = (6.1 - 4.6 * amount) * radians;
  return {
    headYaw: 0, headPitch: -.14 * amount * radians, headRoll: -.11 * sway * radians,
    bodyYaw: 0, bodyPitch: .16 * amount * radians, bodyRoll: .22 * sway * radians,
    leftArmX: 0, rightArmX: 0, leftArmZ: arm, rightArmZ: -arm, leftArmTwist: 0, rightArmTwist: 0,
    shoulderLift: .78 * amount, hipShiftX: 0, hipSettle: 0,
  };
}

function box(matrix, center, size) {
  return new OBB(new Vector3(...center).applyMatrix4(matrix), new Vector3(...size).multiplyScalar(.5),
    new Matrix3().setFromMatrix4(matrix));
}

const cameras = Array.from({ length: 16 }, (_, i) => {
  const angle = 360 * i / 16;
  const camera = new PerspectiveCamera(50, 582 / 782, .5, 320);
  camera.position.set(42.4 * Math.sin(angle * radians), 15.75, 42.4 * Math.cos(angle * radians));
  camera.lookAt(0, 15.75, 0);
  camera.updateMatrixWorld();
  return camera;
});

function outerCorners(part) {
  const corners = [], inflate = part.part === "head" ? 1 : .5;
  const half = part.size.map(n => (n + inflate) / 2);
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    corners.push(new Vector3(part.center[0] + x * half[0], part.center[1] + y * half[1], part.center[2] + z * half[2]));
  }
  return corners;
}

function checkContact(arm, width, x, chest, head, trace) {
  // Require a patch of solid bare skin on the chest's side, not one touching corner.
  const side = Math.sign(x), intoArm = arm.clone().invert().multiply(chest), sample = new Vector3();
  let contactArea = 0;
  for (let y = 2.25; y < 6; y += .5) for (let z = -1.75; z < 2; z += .5) {
    sample.set(side * 4, y, z).applyMatrix4(intoArm);
    if (Math.abs(sample.x - x) <= width / 2 + 1e-5 && Math.abs(sample.y) <= 2 && Math.abs(sample.z) <= 2) {
      contactArea += .25;
    }
  }
  const hand = box(arm, [x, -9, 0], [width, 2, 4]);
  assert.ok(contactArea >= 3, trace + " lost bare shoulder contact");
  assert.ok(!box(chest, [0, 0, 0], [7.98, 11.98, 3.98]).intersectsOBB(hand), trace + " hand inside torso");
  assert.ok(!box(head, [0, 4, 0], [7.98, 7.98, 7.98]).intersectsOBB(hand), trace + " hand inside head");
}

function checkHips(chest, legs, rest, trace) {
  for (const [i, leg] of legs.entries()) {
    assert.deepEqual(leg.elements, rest[i].elements, trace + " foot moved");
    // The bottom of the solid torso must meet a patch on each thigh. Allow the
    // faces to coincide, as they do on the stock skinview3d rig at neutral.
    const intoChest = chest.clone().invert().multiply(leg);
    let connected = 0;
    for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
      const p = new Vector3(x, .08, z).applyMatrix4(intoChest);
      if (Math.abs(p.x) <= 4 && Math.abs(p.z) <= 2 && p.y >= -6 && p.y < -3) connected++;
    }
    assert.ok(connected >= 2, trace + " lost hip contact with leg " + i);
  }
}

for (const [index, gesture] of characterGestures.entries()) {
  test(gesture.name + " stays connected, clears the chest and fits the normal player preview", () => {
    const rig = createRig(), point = new Vector3(), projected = new Vector3();
    for (const variant of ["classic", "slim"]) {
      const parts = skinLayout(variant).map(part => ({ ...part, corners: outerCorners(part) }));
      const skin = new SkinObject();
      skin.modelType = variant === "slim" ? "slim" : "default";
      const fallback = bindPreviewRig(skin);
      skin.updateMatrixWorld(true);
      const legNames = ["leftLeg", "rightLeg"];
      const primaryLegs = legNames.map(n => new Matrix4().fromArray(rig.matrices[n]));
      const fallbackLegs = legNames.map(n => skin[n].matrixWorld.clone());
      for (const duration of [gesture.minDuration, gesture.maxDuration]) {
        for (let t = 0; t <= duration; t += 50) for (const [breath, sway] of [[0, -1], [1, 1]]) {
          const trace = `${variant} ${t}/${duration}ms, breath ${breath}`;
          const p = breathingPose(breath, sway);
          applyCharacterGesture(p, index, t, duration);
          rig.update(p);
          fallback.apply(p);
          skin.updateMatrixWorld(true);
          const chest = new Matrix4().fromArray(rig.matrices.torso);
          const head = new Matrix4().fromArray(rig.matrices.head);
          checkHips(chest, legNames.map(n => new Matrix4().fromArray(rig.matrices[n])), primaryLegs, trace + " delightRender");
          checkHips(skin.body.matrixWorld, legNames.map(n => skin[n].matrixWorld), fallbackLegs, trace + " fallback");
          for (const part of parts) {
            const m = new Matrix4().fromArray(rig.matrices[part.part]);
            if (part.part.endsWith("Arm")) {
              const width = part.size[0], x = part.center[0];
              checkContact(m, width, x, chest, head, trace + " delightRender " + part.part);
              checkContact(skin[part.part].matrixWorld, width, x, skin.body.matrixWorld, skin.head.matrixWorld,
                trace + " fallback " + part.part);
            }
            for (const corner of part.corners) {
              point.copy(corner).applyMatrix4(m);
              for (const camera of cameras) {
                projected.copy(point).project(camera);
                assert.ok(Math.max(Math.abs(projected.x), Math.abs(projected.y)) <= 1,
                  `${trace} clipped ${part.part} at (${projected.x}, ${projected.y})`);
              }
            }
          }
        }
      }
    }
  });
}

test("turning the cuff changes its facing around the raised arm's own axis on both rigs", () => {
  const rig = createRig(), skin = new SkinObject(), fallback = bindPreviewRig(skin);
  const p = { ...breathingPose(.5, 0), rightArmX: -58 * radians, rightArmZ: .28 };
  function orientations() {
    rig.update(p);
    fallback.apply(p);
    skin.updateMatrixWorld(true);
    return [new Matrix4().fromArray(rig.matrices.rightArm), skin.rightArm.matrixWorld.clone()];
  }
  const before = orientations();
  p.rightArmTwist = 31 * radians;
  orientations().forEach((m, i) => {
    const relative = before[i].clone().invert().multiply(m);
    assert.ok(new Vector3().setFromMatrixPosition(relative).length() < 1e-5, "shoulder pivot moved");
    const y = new Vector3(0, 1, 0), x = new Vector3(1, 0, 0);
    assert.ok(y.clone().transformDirection(relative).distanceTo(y) < 1e-5, "longitudinal axis swung");
    assert.ok(Math.abs(x.clone().transformDirection(relative).angleTo(x) - 31 * radians) < 1e-5, "cuff facing");
  });
});

test("shifting weight translates the upper body and its equipment once with both feet planted", () => {
  const rig = createRig(), player = new PlayerObject();
  const { skin, cape, elytra } = player;
  const fallback = bindPreviewRig(skin, [cape, elytra]);
  const p = breathingPose(0, 0);
  function snapshots() {
    rig.update(p);
    fallback.apply(p);
    player.updateMatrixWorld(true);
    const primary = Object.entries(rig.matrices).map(([name, m]) => [name, new Matrix4().fromArray(m)]);
    const fallbackParts = { torso: skin.body, head: skin.head, leftArm: skin.leftArm, rightArm: skin.rightArm,
      leftLeg: skin.leftLeg, rightLeg: skin.rightLeg, cape, elytra };
    return [...primary, ...Object.entries(fallbackParts).map(([name, part]) => [name, part.matrixWorld.clone()])];
  }
  const base = snapshots();
  for (const shift of [.48, -.48, 0]) {
    p.hipShiftX = shift;
    p.hipSettle = shift === 0 ? 0 : .24;
    snapshots().forEach(([name, m], i) => {
      const expected = base[i][1].clone();
      if (!name.endsWith("Leg")) {
        expected.elements[12] += shift;
        expected.elements[13] -= p.hipSettle;
      }
      assert.ok(m.elements.every((v, j) => Math.abs(v - expected.elements[j]) < 1e-5),
        name + " did not preserve its orientation and expected offset");
    });
  }
});

// Sample actual joints relative to the torso so a torso rotation alone cannot
// masquerade as a second arm moving, or as the two hands meeting.
function choreography(index, duration, variant, renderer, rate = 30) {
  const rig = createRig(), skin = new SkinObject(), frames = [];
  skin.modelType = variant === "slim" ? "slim" : "default";
  const fallback = bindPreviewRig(skin);
  const width = variant === "slim" ? 3 : 4;
  const armX = (width - 2) / 2;
  function matrix(name) {
    if (renderer === "fallback") return skin[name === "torso" ? "body" : name].matrixWorld;
    return new Matrix4().fromArray(rig.matrices[name]);
  }
  const count = Math.ceil(duration * rate / 1000);
  for (let i = 0; i <= count; i++) {
    const time = i * duration / count;
    const pose = breathingPose(.5, 0);
    applyCharacterGesture(pose, index, time, duration);
    if (renderer === "fallback") {
      fallback.apply(pose);
      skin.updateMatrixWorld(true);
    } else {
      rig.update(pose);
    }
    const intoChest = matrix("torso").clone().invert();
    const local = (m, x, y, z) => new Vector3(x, y, z).applyMatrix4(m).applyMatrix4(intoChest);
    const leftArm = matrix("leftArm"), rightArm = matrix("rightArm");
    const left = local(leftArm, armX, -9, 0), right = local(rightArm, -armX, -9, 0);
    const cuff = local(rightArm, -armX, -7.5, 0);
    // Contact collars allow a quarter texel of air at a sleeve boundary.
    const forearm = box(leftArm, [armX, -6, 0], [width + .25, 4.25, 4.25]);
    const checkingHand = box(leftArm, [armX, -9, 0], [width + .25, 2.25, 4.25]);
    const presentedCuff = box(rightArm, [-armX, -7.5, 0], [width + .25, 2.25, 4.25]);
    const supportingHand = box(rightArm, [-armX, -9, 0], [width + .25, 2.25, 4.25]);
    const head = matrix("head");
    const nose = local(head, 0, 4, 4);
    const eyes = local(head, 0, 4.5, 4);
    const faceForward = local(head, 0, 4.5, 5).sub(eyes).normalize();
    const towardCuff = cuff.clone().sub(eyes).normalize();
    const torso = matrix("torso");
    const chest = new Vector3(3, 4, 2).applyMatrix4(torso);
    const hip = new Vector3(0, -6, 0).applyMatrix4(torso);
    frames.push({ time, pose, left, right, cuff, nose, chest, hip,
      gazeError: faceForward.angleTo(towardCuff),
      forwardError: Math.acos(Math.max(-1, Math.min(1, towardCuff.z))),
      touchingCuff: checkingHand.intersectsOBB(presentedCuff),
      bracingForearm: supportingHand.intersectsOBB(forearm) });
  }
  return frames;
}

function sustained(frames, ms, predicate) {
  let start;
  return frames.some(f => {
    if (!predicate(f)) { start = undefined; return false; }
    start ??= f.time;
    return f.time - start >= ms;
  });
}

const peak = values => Math.max(...values);

// Work in skin pixels per second, independent of authored key times or easing names.
// The hand is measured relative to the chest; the chest is measured over planted feet.
function velocityProfile(frames, part) {
  return frames.slice(1).map((f, i) => {
    const movement = f[part].clone().sub(frames[i][part]).multiplyScalar(1000 / (f.time - frames[i].time));
    return { time: (frames[i].time + f.time) / 2, movement, speed: movement.length() };
  });
}

function checkPhrasing(index, gesture, duration) {
  const frames = choreography(index, duration, "classic", "delightRender", 120);
  const handSide = ["right", "right", "right", "left", "left"][index];
  const hand = velocityProfile(frames, handSide), chest = velocityProfile(frames, "chest");
  const otherHand = velocityProfile(frames, handSide === "left" ? "right" : "left");
  const face = velocityProfile(frames, "nose");
  let stillSince;
  for (const [i, sample] of hand.entries()) {
    if (sample.time < .20 * duration || sample.time > .80 * duration) continue;
    if (Math.max(sample.speed, otherHand[i].speed, chest[i].speed, face[i].speed) < .5) {
      stillSince ??= sample.time;
      assert.ok(sample.time - stillSince < 470, gesture.name + " holds all four landmarks still together");
    } else {
      stillSince = undefined;
    }
  }
  for (const profile of [hand, chest]) {
    const maximum = peak(profile.map(v => v.speed));
    // A discontinuous tangent would produce a material speed/direction jump
    // even between two adjacent samples only 8 ms apart.
    let largestChange = 0;
    for (let i = 1; i < profile.length; i++) {
      largestChange = Math.max(largestChange, profile[i].movement.distanceTo(profile[i-1].movement));
    }
    assert.ok(largestChange / maximum < .22, gesture.name + " breaks velocity continuity");
  }
  const fastest = samples => samples.reduce((a, b) => a.speed >= b.speed ? a : b);
  let greatestSeparation = 0;
  for (const [from, to] of [[0, duration * .40], [duration * .62, duration]]) {
    const inWindow = v => v.time >= from && v.time <= to;
    const wrist = hand.filter(inWindow), torso = chest.filter(inWindow);
    const fastestHand = fastest(wrist), fastestTorso = fastest(torso);
    greatestSeparation = Math.max(greatestSeparation, Math.abs(fastestHand.time - fastestTorso.time));
    // A near-linear transit with only a one-frame start/stop fails these
    // intermediate-speed checks even when the start and end positions match.
    const intermediate = s => s.speed > .18 * fastestHand.speed && s.speed < .74 * fastestHand.speed;
    for (const beforePeak of [true, false]) {
      const ramp = wrist.filter(s => beforePeak ? s.time < fastestHand.time : s.time > fastestHand.time);
      assert.ok(sustained(ramp, 40, intermediate), gesture.name + " hand needs a visible speed ramp through the transition");
    }
    assert.ok(wrist.some((s, i) => s.speed > .20 * fastestHand.speed && torso[i].speed > .20 * fastestTorso.speed),
      gesture.name + " moves hand and torso in disconnected steps");
  }
  assert.ok(greatestSeparation > 95, gesture.name + " synchronizes its main hand and torso speed peaks");
  const hipX = frames.map(f => f.hip.x);
  assert.ok(peak(hipX) - Math.min(...hipX) > .35, gesture.name + " hips do not transfer weight");
  assert.ok(peak(frames.map(f => f.pose.hipSettle)) > .18, gesture.name + " pelvis never settles");
}

function checkChoreography(gesture, duration, frames) {
  const first = frames[0], last = frames.at(-1);
  for (const side of ["left", "right"]) {
    assert.ok(peak(frames.map(f => f[side].distanceTo(first[side]))) > 1,
      gesture.name + " leaves the " + side + " arm idle");
    assert.ok(first[side].distanceTo(last[side]) < 1e-5);
    assert.ok(first[side].distanceTo(frames[1][side]) < .1, "hand snaps on entry");
    assert.ok(last[side].distanceTo(frames.at(-2)[side]) < .1, "hand snaps on exit");
    let previousStep = new Vector3();
    for (let i = 1; i < frames.length; i++) {
      const step = frames[i][side].clone().sub(frames[i-1][side]);
      assert.ok(step.length() < 2.15, "hand travels too far in one 30 Hz frame");
      assert.ok(step.distanceTo(previousStep) < .47, "abrupt change in hand velocity");
      previousStep = step;
    }
  }
  const torsoAngle = f => Math.hypot(f.pose.bodyYaw, f.pose.bodyPitch, f.pose.bodyRoll);
  assert.ok(peak(frames.map(torsoAngle)) > 5 * radians, "torso never leaves idle");
  const middle = frames.filter(f => f.time >= duration * .38 && f.time <= duration * .73);
  const shifts = middle.map(f => Math.max(...["left", "right", "nose"].map(k => f[k].distanceTo(middle[0][k])),
    6 * Math.abs(f.pose.bodyYaw - middle[0].pose.bodyYaw)));
  assert.ok(peak(shifts) > .18, "all joints freeze through middle of hold");
  switch (gesture.name) {
    case "Sleeve check": {
      const turn = frames.findIndex(f => Math.abs(f.pose.rightArmTwist) > 4 * radians);
      const lift = frames.findIndex(f => f.right.y > first.right.y + .55);
      assert.ok(turn >= 0 && turn < lift, "cuff must turn before it rises");
      assert.ok(sustained(frames, 250, f => f.cuff.z > 3.5 && f.touchingCuff),
        "checking hand does not meet the presented cuff");
      const gathered = frames.find(f => f.touchingCuff && f.cuff.z > 3.5);
      assert.ok(gathered, "missing initial cuff gather");
      const high = frames.reduce((a, b) => a.right.y > b.right.y ? a : b);
      const beforePeek = frames.filter(f => f.time >= gathered.time && f.time < high.time && f.cuff.z > 3.5);
      assert.ok(beforePeek.length, "missing dip before the high-cuff peek");
      const dip = beforePeek.reduce((a, b) => a.pose.headPitch >= b.pose.headPitch ? a : b);
      assert.ok(dip.forwardError - dip.gazeError > 18 * radians, "the dip must turn the face toward the cuff");
      const highCuff = frames.filter(f => f.time > dip.time && f.right.y >= high.right.y - .5);
      assert.ok(highCuff.every(f => f.forwardError - f.gazeError > 10 * radians && f.gazeError < 60 * radians),
        "the face turns away while the cuff is held high");
      assert.ok(sustained(frames, 150, f => f.time > dip.time && f.cuff.z > 3.5 &&
        f.right.y > gathered.right.y + 2 && dip.pose.headPitch - f.pose.headPitch > 5 * radians &&
        f.forwardError - f.gazeError > 10 * radians),
        "the head must rise after its deepest dip and keep attending to the raised cuff");
      break;
    }
    case "Hands behind the back": {
      const clasped = frames.filter(f => f.left.z < -4 && f.right.z < -4 && f.left.distanceTo(f.right) < 5.8);
      assert.ok(sustained(frames, 600, f => clasped.includes(f)), "hands do not gather behind hips");
      const twists = clasped.map(f => f.pose.bodyYaw);
      assert.ok(peak(twists) > 2 * radians && Math.min(...twists) < -2 * radians, "missing twist from side to side");
      break;
    }
    case "Quiet hello": {
      const raised = frames.filter(f => f.right.y > 8 && f.right.x < -5);
      assert.ok(raised.length > 5, "missing raised greeting hand");
      const outside = Math.min(...raised.map(f => f.right.x));
      const wave = raised.findIndex(f => f.right.x === outside);
      // About half a classic hand width in each direction at preview scale.
      assert.ok(raised.slice(0,wave).some(f => f.right.x - outside > 1.7) &&
        raised.slice(wave + 1).some(f => f.right.x - outside > 1.7), "wave must visibly travel out and return");
      break;
    }
    case "After you": {
      assert.ok(sustained(frames, 250, f => f.left.x > 9 && f.left.z > 3 && f.left.y < 1 &&
        f.right.z > 2 && f.right.x > first.right.x + 1), "counterhand does not accompany the open invitation");
      break;
    }
    case "Cross-body stretch": {
      assert.ok(sustained(frames, 350, f => f.left.x < -1 && f.left.y > 2 && f.left.z > 5 &&
        f.bracingForearm), "supporting hand does not brace the extended forearm");
      break;
    }
  }
}

for (const [index, gesture] of characterGestures.entries()) {
  test(gesture.name + " varies hand speed, overlaps the torso and transfers weight", () => {
    for (const duration of [gesture.minDuration, gesture.maxDuration]) checkPhrasing(index, gesture, duration);
  });
  test(gesture.name + " coordinates both arms and the torso and eases into and out of the gesture", () => {
    for (const variant of ["classic", "slim"]) {
      for (const renderer of ["delightRender", "fallback"]) {
        for (const duration of [gesture.minDuration, gesture.maxDuration]) {
          const frames = choreography(index, duration, variant, renderer);
          checkChoreography(gesture, duration, frames);
        }
      }
    }
  });
}
