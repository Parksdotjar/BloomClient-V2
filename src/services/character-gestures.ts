import type { CharacterPose } from "./character-motion";

/** Durations use active preview milliseconds. Entry and release mark fractions of the full clip. */
export const characterGestures = [
  { name: "Sleeve check", minDuration: 4800, maxDuration: 6200, entryEnd: .36, releaseStart: .78 },
  { name: "Hands behind the back", minDuration: 6800, maxDuration: 9000, entryEnd: .29, releaseStart: .82 },
  { name: "Quiet hello", minDuration: 3200, maxDuration: 4400, entryEnd: .34, releaseStart: .79 },
  { name: "After you", minDuration: 4200, maxDuration: 5700, entryEnd: .37, releaseStart: .76 },
  { name: "Cross-body stretch", minDuration: 5500, maxDuration: 7500, entryEnd: .41, releaseStart: .75 },
] as const;

const rad = Math.PI / 180;

// Times are percentages of each performance. Angles are degrees and hip distances
// are skin pixels. Keys between two movements in the same direction retain velocity.
type Key = readonly [time: number, value: number];
type Curve = ReadonlyArray<{ time: number; value: number; slope: number }>;
type Joint = Exclude<keyof CharacterPose, "shoulderLift" | "hipShiftX" | "hipSettle">;
type Channels = Partial<Record<Joint | "hipShiftX" | "hipSettle" | "armControl" | "breathDamping", Curve>>;

function curve(...authored: Key[]): Curve {
  const keys: Key[] = [[0, 0], ...authored, [100, 0]];
  return keys.map(([time, value], i) => {
    let slope = 0;
    if (i > 0 && i < keys.length - 1) {
      // Unequally-spaced PCHIP tangents: arrive at a local extremum at rest,
      // and pass through intermediate targets without a stop or an overshoot.
      const prev = keys[i - 1], next = keys[i + 1];
      const left = time - prev[0], right = next[0] - time;
      const incoming = (value - prev[1]) / left, outgoing = (next[1] - value) / right;
      if (incoming * outgoing > 0) {
        const w1 = 2 * right + left, w2 = right + 2 * left;
        slope = (w1 + w2) / (w1 / incoming + w2 / outgoing);
      }
    }
    return { time, value, slope };
  });
}

function sample(keys: Curve, at: number) {
  let i = 1;
  while (i < keys.length - 1 && keys[i].time < at) i++;
  const a = keys[i - 1], b = keys[i], span = b.time - a.time;
  const u = (at - a.time) / span, v = 1 - u;
  return v * v * ((1 + 2 * u) * a.value + u * span * a.slope)
    + u * u * ((3 - 2 * u) * b.value - v * span * b.slope);
}

function choreography({ armControl, breathDamping, hipShiftX, hipSettle, ...joints }: Channels) {
  // Compile the property list once. Joint tracks add angles to this frame's
  // base pose after the authored hand movement takes over from the idle swing.
  const angles = Object.entries(joints) as [Joint, Curve][];
  return (p: CharacterPose, time: number) => {
    if (armControl) {
      const idleWeight = 1 - sample(armControl, time);
      p.leftArmZ *= idleWeight;
      p.rightArmZ *= idleWeight;
    }
    if (breathDamping) p.shoulderLift *= 1 - sample(breathDamping, time);
    if (hipShiftX) p.hipShiftX = sample(hipShiftX, time);
    if (hipSettle) p.hipSettle = sample(hipSettle, time);
    for (const [joint, keys] of angles) p[joint] = (p[joint] ?? 0) + sample(keys, time) * rad;
  };
}

// Sleeve check. Shoulder rolls the cuff towards the light before the hand rises.
// The left hand pinches it once; the right raises it alone and the gaze follows.
const sleeveCheck = choreography({
  armControl: curve([8,.12], [27,.86], [66,.93], [82,.78], [96,.02]),
  hipShiftX: curve([7,.14], [23,-.27], [40,-.53], [59,-.42], [73,-.29], [88,.09]),
  hipSettle: curve([7,.17], [22,.25], [37,.65], [49,.49], [68,.23], [84,.29]),
  bodyYaw: curve([6,3], [17,-4], [28,-13], [40,-16], [52,-12], [69,-6], [81,-9], [94,1]),
  bodyPitch: curve([7,-1.4], [22,5], [37,10], [46,9], [67,3.4], [80,5.5], [94,.7]),
  bodyRoll: curve([8,-1.6], [24,2.8], [38,4.9], [48,4.2], [68,.7], [81,2.5], [92,-.8]),
  rightArmTwist: curve([3,1.5], [10,23], [16,31], [29,25], [38,35], [47,29], [65,42], [77,36], [88,17], [94,4]),
  rightArmX: curve([5,2.8], [12,-4], [21,-38], [28,-51], [34,-48], [42,-54], [50,-47], [59,-65], [67,-84], [74,-79], [84,-54], [92,-20], [97,-3]),
  rightArmZ: curve([5,-3.5], [12,-10], [18,-5.5], [25,18], [34,29], [42,31], [52,28], [68,24], [78,26], [86,14], [91,0], [95,-5]),
  leftArmX: curve([9,3], [15,-4], [25,-40], [34,-55], [43,-60], [49,-56], [62,-41], [77,-39], [85,-25], [94,-3]),
  leftArmZ: curve([8,2.4], [20,1.3], [26,-9], [36,-31], [43,-33], [51,-28], [63,-16], [74,-7], [80,1.8], [88,4], [94,3]),
  leftArmTwist: curve([19,2], [30,-8], [41,-22], [49,-14], [66,-5], [80,-7], [93,1]),
  headYaw: curve([7,-3], [21,-12], [33,-20], [43,-19], [56,-20], [69,-18], [81,-15], [93,1.5]),
  headPitch: curve([8,-2.2], [19,7], [32,26], [42,34], [50,29], [61,19], [69,14], [78,16], [86,10], [94,-.9]),
  headRoll: curve([10,-.8], [26,3], [41,5.8], [53,3.9], [69,-1.1], [82,2], [95,-.4]),
});

// Hands behind the back. One wrist waits for the other; the eyes catch
// something, the chest follows, then the weight rolls over to the other foot.
const handsBehind = choreography({
  armControl: curve([8,.28], [22,.88], [71,.95], [87,.82], [97,.08]),
  hipShiftX: curve([7,-.18], [20,.18], [39,.52], [48,.58], [61,.17], [75,-.55], [85,-.42], [94,-.12]),
  hipSettle: curve([9,.27], [22,.12], [44,.28], [57,.13], [72,.37], [85,.22]),
  bodyYaw: curve([6,-4], [17,3], [27,7], [38,18], [47,23], [55,18], [64,1], [73,-13], [81,-16], [92,-3], [97,.8]),
  bodyPitch: curve([7,2], [18,-4.4], [34,-7], [49,-5.1], [65,-3.7], [78,-2.8], [89,-3.5]),
  bodyRoll: curve([9,-1.5], [24,2.2], [40,4.8], [51,4.1], [65,.6], [78,-3.9], [87,-3.1], [96,.3]),
  rightArmX: curve([3,-2], [12,32], [18,43], [27,40], [46,44], [62,41], [77,40], [87,37], [94,17], [98,2]),
  rightArmZ: curve([7,-2.5], [13,.3], [19,17], [25,26], [41,27], [62,24], [78,26], [83,20], [88,-1.5], [92,-4.6], [96,-2.4]),
  rightArmTwist: curve([12,1], [23,10], [43,6], [69,14], [82,8], [89,1], [95,-.5]),
  leftArmX: curve([7,-2.6], [15,16], [22,37], [28,41], [39,38], [58,39], [76,43], [83,39], [90,16], [96,1]),
  leftArmZ: curve([9,2.3], [18,2], [23,-11], [29,-25], [43,-23], [61,-24], [76,-26], [81,-18], [87,.8], [93,3]),
  leftArmTwist: curve([16,1.5], [28,-8.5], [45,-4], [70,-10], [82,-6], [92,1]),
  headYaw: curve([11,-3], [20,2], [30,17], [38,25], [48,20], [56,6], [64,-17], [70,-25], [82,-15], [89,-5], [96,1.5]),
  headPitch: curve([8,1.2], [24,-6.1], [40,-2.6], [51,-4.8], [67,2.4], [77,.8], [88,-1.7]),
  headRoll: curve([11,1.2], [25,-2], [40,-6.5], [52,-4], [66,3.5], [74,6.2], [86,3], [95,-.5]),
});

// Quiet hello. The gaze leads the recognition; the hip and the free arm load
// in the opposite direction before the greeting hand swings out and back in.
const quietHello = choreography({
  armControl: curve([9,.14], [25,.87], [69,.94], [84,.77], [96,.04]),
  breathDamping: curve([16,.14], [36,.26], [58,.30], [80,.20]),
  hipShiftX: curve([6,-.23], [16,.02], [32,.41], [46,.64], [62,-.04], [70,-.28], [83,.12], [93,.06]),
  hipSettle: curve([7,.26], [19,.36], [33,.10], [45,.32], [62,.09], [74,.21], [89,.13]),
  bodyYaw: curve([7,3.5], [19,-4], [33,-11], [46,-3], [64,-14], [76,-10], [92,1.6]),
  bodyPitch: curve([9,3.7], [23,-1.5], [36,-4], [49,-2.7], [66,.8], [78,-2.1], [94,.9]),
  bodyRoll: curve([6,1.7], [17,-1], [33,-4.3], [45,-7.5], [52,-5.1], [65,1.9], [74,-.8], [85,-2.5], [95,.5]),
  rightArmX: curve([6,5.1], [13,-9], [18,-42], [24,-86], [30,-120], [36,-133], [45,-134], [57,-127], [65,-121], [74,-130], [82,-117], [88,-69], [93,-29], [96,-6.5], [98,-.7]),
  rightArmZ: curve([5,-2.1], [16,-1.4], [24,.2], [32,-5.8], [37,-10.6], [46,-23], [51,-20], [59,-4], [65,3.5], [70,2], [78,-7.8], [85,-5.5], [90,.2], [96,-1.8]),
  rightArmTwist: curve([13,-3], [27,5], [36,14], [46,-14], [52,-8], [65,22], [70,20], [81,5], [92,-2]),
  leftArmX: curve([8,-2.3], [18,7], [32,18], [46,7], [57,12], [68,21], [81,16], [92,4], [97,-1.1]),
  leftArmZ: curve([11,1.1], [26,6], [39,9.5], [49,7], [66,10], [82,7], [94,1.1]),
  headYaw: curve([4,-3], [12,-14], [21,-10], [36,-12], [46,-6], [63,-13], [76,-8], [91,-3], [97,.8]),
  headPitch: curve([6,-1.5], [13,-4.5], [21,-3], [37,-3.8], [47,-1], [63,4.8], [72,1.5], [81,-2.1], [94,.7]),
  headRoll: curve([7,1], [17,5.4], [34,7], [46,-.7], [64,6.3], [75,4.8], [89,2.2]),
});

// After you. Shift away to open the path. The free hand arrives at the belt as
// the presenting hand travels outward; the neck and chest rise ahead of that arm.
const afterYou = choreography({
  armControl: curve([9,.35], [29,.88], [69,.94], [86,.76], [96,.04]),
  hipShiftX: curve([8,.18], [20,-.21], [34,-.51], [51,-.62], [68,-.47], [80,-.33], [94,.08]),
  hipSettle: curve([10,.16], [25,.21], [39,.39], [52,.65], [63,.49], [76,.16], [89,.21]),
  bodyYaw: curve([7,-5], [17,5], [27,18], [37,27], [50,22], [60,20], [73,25], [83,20], [95,2]),
  bodyPitch: curve([7,-1.6], [18,1], [31,3.1], [47,11.2], [54,13], [64,9], [78,1.7], [88,2.8], [96,.4]),
  bodyRoll: curve([8,1.9], [21,-1], [38,-2.9], [54,-4.5], [72,-1.7], [85,-2.2], [96,.3]),
  leftArmX: curve([9,6.6], [18,.4], [30,-22], [39,-30], [49,-32], [66,-28], [76,-26], [85,-20], [94,-6]),
  leftArmZ: curve([9,3.4], [22,6.4], [32,18], [40,24], [56,25], [69,24], [78,22], [85,16], [96,1.5]),
  leftArmTwist: curve([8,-4], [23,2], [38,18], [51,24], [72,19], [85,14], [95,2]),
  rightArmX: curve([5,-2], [15,-31], [21,-44], [31,-42], [49,-47], [62,-45], [77,-40], [87,-30], [95,-7]),
  rightArmZ: curve([8,-2.6], [15,-1], [22,16], [30,29], [49,32], [64,28], [77,25], [84,14], [89,-1], [95,-3]),
  rightArmTwist: curve([13,-1], [28,11], [49,16], [63,12], [81,8], [91,1]),
  headYaw: curve([4,-1.2], [16,13], [25,18], [36,13], [48,3], [58,2], [69,10], [78,14], [87,8], [97,-.5]),
  headPitch: curve([9,-1.8], [26,3.7], [36,6], [46,12], [55,9], [67,1], [76,-1.3], [87,2.1], [96,.2]),
  headRoll: curve([9,.9], [24,-2.5], [36,-3.8], [53,1.7], [69,-1], [81,-3], [94,-.7]),
});

// Cross-body stretch. The straight arm leads, the other hand catches the
// sleeve, then the hips turn beneath the shoulders to put weight into the pull.
const crossBody = choreography({
  armControl: curve([10,.22], [31,.88], [71,.93], [86,.81], [96,.08]),
  breathDamping: curve([14,.08], [36,.18], [63,.24], [83,.16]),
  hipShiftX: curve([8,-.19], [22,.19], [37,.42], [54,.62], [69,.47], [81,.29], [93,-.09]),
  hipSettle: curve([9,.24], [23,.15], [38,.26], [54,.52], [67,.47], [82,.19], [91,.21]),
  bodyYaw: curve([8,6], [19,-2], [30,-13], [41,-18], [54,-27], [66,-24], [78,-15], [88,-9], [96,1.5]),
  bodyPitch: curve([9,-1.5], [24,2.1], [39,4.1], [56,6.6], [67,5.7], [79,2.7], [90,1.6]),
  bodyRoll: curve([8,1.3], [26,-1.4], [41,-2.6], [55,-4.1], [68,-3.4], [82,-1.7], [95,.5]),
  leftArmX: curve([5,6], [11,-5], [19,-52], [24,-72], [31,-75], [40,-72], [53,-75], [65,-73], [77,-70], [85,-58], [92,-30], [97,-5]),
  leftArmZ: curve([9,2.3], [17,1.4], [23,-19], [32,-49], [41,-53], [53,-55], [63,-54], [75,-50], [82,-39], [89,-10], [93,1], [97,2]),
  leftArmTwist: curve([13,3], [25,-2], [40,-7], [54,-10], [67,-8], [82,-6], [93,1]),
  rightArmX: curve([11,2.7], [18,-5], [29,-48], [37,-66], [46,-65], [56,-69], [65,-68], [76,-63], [84,-45], [93,-9]),
  rightArmZ: curve([15,-1.9], [25,-1], [33,21], [41,42], [53,44], [65,41], [73,38], [81,18], [87,.4], [94,-2.3]),
  rightArmTwist: curve([23,-3], [34,5], [44,12], [57,17], [65,15], [79,10], [89,1]),
  headYaw: curve([9,2], [24,-5], [34,6], [42,13], [58,21], [68,23], [80,12], [90,2], [96,-1]),
  headPitch: curve([11,-.8], [25,-2.4], [39,-4.7], [52,-2.8], [65,3.6], [75,2], [84,-1.9], [94,.7]),
  headRoll: curve([10,-.9], [29,1.9], [45,3.7], [63,6.1], [73,4.5], [85,1.7], [95,-.4]),
});

const performances = [sleeveCheck, handsBehind, quietHello, afterYou, crossBody] as const;

/** Apply to a freshly composed base pose. Camera, planted legs and time remain external. */
export function applyCharacterGesture(p: CharacterPose, index: number, elapsedMs: number, durationMs: number) {
  if (elapsedMs <= 0 || elapsedMs >= durationMs) return;
  performances[index]?.(p, 100 * elapsedMs / durationMs);
}
