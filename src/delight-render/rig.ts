import type { CharacterPose } from "../services/character-motion";
import type { BodyPart } from "./geometry";
import { mat4, multiply, transform, type Mat4 } from "./math.ts";

export type Anchor = "upper" | "hat" | "back" | "cape" | "elytra";
export type RigMatrices = Record<BodyPart | Anchor, Mat4>;
const neutral: CharacterPose = { headPitch:0, headYaw:0, headRoll:0, bodyPitch:0, bodyYaw:0, bodyRoll:0,
  leftArmX:0, rightArmX:0, leftArmZ:0, rightArmZ:0, shoulderLift:0 };

// A rigid 8×4 waist tilts around its center. Seat the rising edge against the
// thighs once it uses up the overlap already supplied by the current breath.
export function hipDrop(pitch: number, roll: number, overlap = 0) {
  const edgeRise = 4 * Math.abs(Math.cos(pitch) * Math.sin(roll)) + 2 * Math.abs(Math.sin(pitch));
  return Math.max(0, edgeRise - overlap);
}

/** Tuck an opening shoulder into the jacket with a continuous velocity at both ends. */
export function shoulderInset(outwardRoll: number) {
  const fraction = Math.min(1, Math.max(0, outwardRoll / (3 * Math.PI / 180)));
  return .10 * fraction * fraction * (3 - 2 * fraction);
}

export function createRig() {
  const matrices: RigMatrices = { upper:mat4(), head:mat4(), torso:mat4(), leftArm:mat4(), rightArm:mat4(),
    leftLeg:mat4(), rightLeg:mat4(), hat:mat4(), back:mat4(), cape:mat4(), elytra:mat4() };
  const local=mat4(), armTurn=mat4();
  const torsoBind=transform(mat4(),0,6,0), hatBind=transform(mat4(),0,7.375,0);
  const backBind=transform(mat4(),0,7,-2), elytraBind=transform(mat4(),0,12,-2);
  // Preserve the stock cape's image-facing basis and outward tilt: Rx(10.8°) * Ry(180°).
  const capeBind=multiply(mat4(),transform(mat4(),0,12,-2,Math.PI*.06),transform(mat4(),0,0,0,0,Math.PI));
  transform(matrices.leftLeg,1.9,12,-.1);
  transform(matrices.rightLeg,-1.9,12,-.1);

  function arm(matrix: Mat4, side: 1 | -1, pitch: number, roll: number, twist = 0) {
    const inset=shoulderInset(side*roll);
    transform(local,side*(5-inset),10,0,pitch,0,roll);
    multiply(matrix,matrices.upper,local);
    if (twist) multiply(matrix,matrix,transform(armTurn,0,0,0,0,twist));
  }
  function update(pose: CharacterPose) {
    // The legs finish at y=12. Even the highest corner of the rotated pelvis
    // stays below that plane at peak inhale. All parts retain their true dimensions.
    const lift=pose.shoulderLift;
    const height=11+lift-(pose.hipSettle ?? 0);
    const drop=hipDrop(pose.bodyPitch,pose.bodyRoll,12-height);
    transform(matrices.upper,pose.hipShiftX ?? 0,height-drop,0,pose.bodyPitch,pose.bodyYaw,pose.bodyRoll);
    multiply(matrices.torso,matrices.upper,torsoBind);
    const breathNod=lift * (1.2*Math.PI/180/.78);
    transform(local,0,12,0,pose.headPitch-breathNod,pose.headYaw,pose.headRoll);
    multiply(matrices.head,matrices.upper,local);
    arm(matrices.leftArm,1,pose.leftArmX,pose.leftArmZ,pose.leftArmTwist);
    arm(matrices.rightArm,-1,pose.rightArmX,pose.rightArmZ,pose.rightArmTwist);
    multiply(matrices.hat,matrices.head,hatBind);
    multiply(matrices.back,matrices.upper,backBind);
    multiply(matrices.cape,matrices.upper,capeBind);
    multiply(matrices.elytra,matrices.upper,elytraBind);
  }
  update(neutral);
  return { matrices, update };
}
