// Distances are presentation only. The service owns the result and point award.
const drops = [
  { meters: 60, ms: 430, ticks: 0 }, // Pass or timeout
  { meters: 90, ms: 930, ticks: 4 },
  { meters: 120, ms: 1290, ticks: 7 },
  { meters: 180, ms: 1790, ticks: 11 },
  { meters: 300, ms: 2660, ticks: 17 },
  { meters: 480, ms: 3600, ticks: 25 },
];

export function dropFor(tier: number) {
  return drops[tier + 1] ?? drops[0];
}

export type Flight = {
  tier: number;
  frame: (progress: number) => void;
  land: () => void;
};

function smoothstep(t: number) {
  return t * t * (3 - 2 * t);
}

// Compose the two curves so the first and last quarters each cover about
// 7% of the drop. The camera, cart, counters and ticks all use this value.
export function travel(elapsed: number, tier: number) {
  const {ms} = dropFor(tier);
  const t = Math.min(1, Math.max(0, elapsed / ms));
  return smoothstep(smoothstep(t));
}

export function cartHeight(tier: number, progress: number) {
  // Keep the start clear of the score panel even in short windows. Applying
  // a minimum to the entire trip would clip the first part of the curve.
  const end = 53 + 8 * tier;
  return `calc(max(137px, 23%) * ${1 - progress} + ${end * progress}%)`;
}
