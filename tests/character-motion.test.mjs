import assert from "node:assert/strict";
import test from "node:test";
import { CharacterMotionClock, PreviewScheduler, readLockerFps } from "../src/services/character-motion.ts";

const deg = Math.PI / 180;
function near(a, b, tolerance = 1e-7) { assert(Math.abs(a - b) <= tolerance, `${a} differs from ${b}`); }
function sample(clock, from, to, dt, yaw = () => 0) {
  for (let t = from; t < to - 1e-7; t += dt) clock.update(t, yaw(t));
  return clock.update(to, yaw(to));
}

test("both shoulders rise while the hands narrow, then both lower on a longer exhale", () => {
  for (const [mode, lift, open, narrow] of [["normal", .78, 6.1, 1.5], ["reduced", .14, 2.3, 1.5]]) {
    const clock = new CharacterMotionClock(mode, false, 9);
    let lastTime = 0;
    for (const [t, fraction] of [[0,0], [1125,.5], [2250,1], [3875,.5], [5500,0], [7750,1]]) {
      const {pose} = sample(clock, lastTime, t, 15);
      near(pose.shoulderLift, lift * fraction);
      near(pose.leftArmZ / deg, open + (narrow - open) * fraction);
      near(pose.rightArmZ, -pose.leftArmZ);
      lastTime = t;
    }
    clock.beginDrag(0);
    sample(clock, 7750, 11000, 25, t => t / 1000);
    near(clock.frame.pose.shoulderLift, 0);
    near(clock.frame.idleTime, 7750);
    near(clock.frame.breathTime, 11000);
    const beforePause = {...clock.frame.pose};
    clock.setPaused(true); sample(clock, 11000, 14100, 25);
    assert.deepEqual(clock.frame.pose, beforePause);
    near(clock.frame.breathTime, 11000);
    clock.setMode("off");
    assert.equal(clock.frame.pose.shoulderLift, 0);
    assert.equal(clock.frame.pose.leftArmZ, 0);
    assert.equal(clock.frame.pose.rightArmZ, 0);
  }
});

test("the five gestures have individual timing, shuffled order and the same motion at 30 and 144 Hz", () => {
  const durations = [[4800,6200], [6800,9000], [3200,4400], [4200,5700], [5500,7500]];
  function trajectory(rate) {
    const clock = new CharacterMotionClock("normal", false, 8);
    const movement = [], gestures = [];
    let current = null, lastEnd = 0, peakRestingGlance = 0;
    for (let i = 0; i <= rate * 650; i++) {
      const frame = clock.update(i * 1000 / rate, 0);
      if (i % rate === 0) movement.push({ ...frame.pose });
      if (frame.gesture === null) {
        peakRestingGlance = Math.max(peakRestingGlance, Math.abs(frame.pose.headYaw));
        assert.equal(frame.stance, 0);
        assert.equal(frame.gestureTime, 0);
        assert.equal(frame.gestureDuration, 0);
        assert.equal(frame.blending, false);
        if (current) {
          assert.deepEqual(current.phases, [true, false, true], "enter, hold and exit");
          lastEnd = current.start + current.duration;
          near(frame.idleTime, lastEnd, 1000 / rate);
          current = null;
        }
        continue;
      }
      assert.equal(frame.stance, frame.gesture + 1);
      if (!current) {
        const start = frame.idleTime - frame.gestureTime;
        const rest = start - lastEnd;
        assert(rest >= 11000 && rest <= 17000, `rested for ${rest} ms`);
        const [min, max] = durations[frame.gesture];
        assert(frame.gestureDuration >= min && frame.gestureDuration <= max);
        current = { id: frame.gesture, start, duration: frame.gestureDuration, rest, phases: [] };
        gestures.push(current);
      }
      assert.equal(frame.gesture, current.id);
      assert.equal(frame.gestureDuration, current.duration);
      near(frame.gestureTime, frame.idleTime - current.start);
      if (frame.blending !== current.phases.at(-1)) current.phases.push(frame.blending);
    }
    assert(gestures.length >= 15);
    assert(peakRestingGlance > 7 * deg, "quiet intervals still include secondary glances");
    for (let i = 0; i + 5 <= gestures.length; i += 5) {
      assert.deepEqual(gestures.slice(i, i + 5).map(g => g.id).sort(), [0,1,2,3,4]);
      if (i) assert.notEqual(gestures[i].id, gestures[i - 1].id, "bag boundary repeats a gesture");
    }
    assert(new Set(gestures.map(g => Math.round(g.rest))).size > 1);
    for (let id = 0; id < 5; id++) {
      assert(new Set(gestures.filter(g => g.id === id).map(g => g.duration)).size > 1);
    }
    return { gestures, movement };
  }
  const low = trajectory(30), high = trajectory(144);
  assert.deepEqual(low.gestures.map(g => [g.id, g.duration]), high.gestures.map(g => [g.id, g.duration]));
  low.gestures.forEach((g, i) => near(g.start, high.gestures[i].start));
  low.movement.forEach((pose, i) => { for (const key of Object.keys(pose)) near(pose[key], high.movement[i][key]); });
});

test("rotation freezes a partial blend, wraps azimuth, caps reversals, settles and keeps the final camera", () => {
  const clock = new CharacterMotionClock("normal", false, 8);
  const stationary = new CharacterMotionClock("normal", false, 8);
  let time = 0;
  while (!clock.update(time, 0).blending && time < 35000) time += 20;
  assert.notEqual(clock.frame.gesture, null);
  sample(stationary, 0, time, 20);
  sample(stationary, time, time + 450, 15);
  sample(clock, time, time + 450, 15); time += 450;
  const { idleTime: phase, gestureTime, gesture } = clock.frame;
  const initial = { ...clock.frame.pose };
  let yaw = Math.PI - .015;
  stationary.beginDrag(0);
  clock.beginDrag(yaw);
  clock.update(time += 20, -Math.PI + .015);
  stationary.update(time, 0);
  assert(Math.abs(clock.frame.pose.headYaw - initial.headYaw) < .6 * deg);
  for (let i = 0; i < 150; i++) {
    yaw += (Math.floor(i / 18) % 2 ? -1 : 1) * .45;
    clock.update(time += 16, yaw);
    stationary.update(time, 0);
    assert.equal(clock.frame.gesture, gesture);
    assert.equal(clock.frame.gestureTime, gestureTime);
    assert.equal(clock.frame.idleTime, phase);
    assert.equal(clock.frame.pose.bodyRoll, stationary.frame.pose.bodyRoll);
    assert(Math.abs(clock.frame.pose.headYaw - stationary.frame.pose.headYaw) <= 5 * deg + 1e-7);
    assert(Math.abs(clock.frame.pose.bodyYaw - stationary.frame.pose.bodyYaw) <= 1.4 * deg + 1e-7);
  }
  clock.endDrag();
  const frozenCamera = Object.freeze({ yaw: Math.PI, zoom: .51 });
  sample(clock, time + 16, time + 900, 16, () => frozenCamera.yaw);
  assert(!clock.frame.settling);
  near(clock.frame.idleTime, phase + 900);
  assert.deepEqual(frozenCamera, {yaw: Math.PI, zoom:.51});
});

test("pause, Reduced and Off take priority over input while cosmetic time remains independent", () => {
  const clock = new CharacterMotionClock("normal", false, 91);
  sample(clock, 0, 18000, 30);
  const pose = { ...clock.frame.pose }, elapsed = clock.frame.cosmeticTime, idle = clock.frame.idleTime;
  clock.setPaused(true); clock.beginDrag(0);
  sample(clock, 18100, 20100, 20, t => t / 20);
  assert.deepEqual(clock.frame.pose, pose);
  assert.equal(clock.frame.cosmeticTime, elapsed);
  clock.setMode("off");
  assert(Object.values(clock.frame.pose).every(n => n === 0));
  assert(clock.frame.paused);
  clock.setPaused(false);
  sample(clock, 20200, 22200, 20, t => t / 20);
  assert(Object.values(clock.frame.pose).every(n => n === 0));
  assert.equal(clock.frame.idleTime, idle);
  assert.equal(clock.frame.cosmeticTime, elapsed + 2000);
  clock.endDrag(); clock.setMode("reduced");
  sample(clock, 22200, 23500, 20);
  assert(clock.frame.pose.shoulderLift > 0 && clock.frame.pose.shoulderLift <= .14);
  assert(Object.entries(clock.frame.pose).every(([k,v]) => ["shoulderLift","leftArmZ","rightArmZ"].includes(k) || v === 0));
  clock.beginDrag(0);
  const before = {...clock.frame.pose};
  sample(clock, 23520, 24600, 20, t => t / 7);
  assert.notEqual(clock.frame.pose.shoulderLift, before.shoulderLift);
  assert.equal(clock.frame.pose.headYaw, 0);
  assert(!clock.frame.blending && !clock.frame.settling);
  clock.endDrag();
  clock.setMode("normal"); sample(clock, 24600, 25000, 20);
  const beforeSleep = {...clock.frame.pose}, timeline = clock.frame.idleTime;
  clock.rebase(); clock.update(86400000, .73);
  assert.deepEqual(clock.frame.pose, beforeSleep);
  assert.equal(clock.frame.idleTime, timeline);
  clock.update(172800000, .73);
  assert(clock.frame.idleTime <= timeline + 100);
});

test("an active gesture survives pause and suspension, and changing motion mode clears it", () => {
  const clock = new CharacterMotionClock("normal", false, 15);
  let now = 0;
  while (clock.update(now, 0).gesture === null && now < 35000) now += 20;
  assert.notEqual(clock.frame.gesture, null);
  sample(clock, now, now + 1500, 20);
  now += 1500;
  const { gesture, gestureTime, gestureDuration, breathTime } = clock.frame;
  const held = { ...clock.frame.pose };
  clock.setPaused(true);
  clock.beginDrag(0);
  sample(clock, now, now + 500, 20, t => t / 500);
  assert.deepEqual(clock.frame.pose, held);
  assert.equal(clock.frame.gestureTime, gestureTime);
  assert.equal(clock.frame.breathTime, breathTime);
  clock.endDrag();
  clock.setPaused(false);
  clock.rebase();
  now += 3600000;
  clock.update(now, 0);
  assert.equal(clock.frame.gesture, gesture);
  assert.equal(clock.frame.gestureTime, gestureTime);
  assert.equal(clock.frame.gestureDuration, gestureDuration);
  clock.update(++now, 0);
  near(clock.frame.gestureTime, gestureTime + 1);
  clock.setMode("reduced");
  for (let i = 0; i < 1700; i++) {
    const frame = clock.update(now += 40, 0);
    assert.equal(frame.gesture, null);
    assert.equal(frame.gestureTime, 0);
    assert.equal(frame.gestureDuration, 0);
    assert.equal(frame.blending, false);
    assert(frame.pose.shoulderLift >= 0 && frame.pose.shoulderLift <= .14);
  }
  clock.setMode("normal");
  const resumed = now;
  while (clock.update(now, 0).gesture === null && now - resumed < 35000) now += 20;
  assert(now - resumed >= 11000 && now - resumed <= 17020 && clock.frame.gesture !== null);
  clock.setPaused(true);
  clock.setMode("off");
  assert.equal(clock.frame.gesture, null);
  assert.equal(clock.frame.gestureTime, 0);
  assert.equal(clock.frame.gestureDuration, 0);
  assert(Object.values(clock.frame.pose).every(n => n === 0));
});

function environment(hz) {
  let now = 0, id = 0, maxPending = 0;
  const tasks = new Map(), period = 1000 / hz;
  const add = (run, at) => {
    tasks.set(++id, {at,run});
    maxPending = Math.max(maxPending, tasks.size);
    return id;
  };
  const driver = {
    now: () => now, frame: run => add(run, (Math.floor((now + .00001) / period) + 1) * period),
    cancelFrame: k => tasks.delete(k), alarm: (run, delay) => add(run, now + delay), cancelAlarm: k => tasks.delete(k),
  };
  return { driver, get pending() {return tasks.size;}, get maxPending() {return maxPending;},
    advance(ms) {
      const until = now + ms;
      while (tasks.size) {
        const [k,task] = [...tasks].sort((a,b)=>a[1].at-b[1].at)[0];
        if (task.at > until) break;
        now = task.at; tasks.delete(k); task.run(now);
      }
      now = until;
    },
  };
}

test("one scheduler caps animated draws, invalidates a static viewer, and suspends without catch-up", () => {
  for (const hz of [60, 120, 144]) {
    const env = environment(hz), clock = new CharacterMotionClock("normal", false, 20);
    let frames = 0, applied, yaw = 0;
    const run = new PreviewScheduler(clock, env.driver, () => yaw, f => { frames++; applied = {...f.pose}; });
    run.setActive(true); env.advance(1000);
    assert(frames >= 29 && frames <= 31, `idle at ${hz}Hz = ${frames} renders`);
    run.beginDrag(); const start = frames, phase = clock.frame.idleTime;
    for (let i=0;i<50;i++){ yaw = (yaw+.15) % (Math.PI * 2); run.input(); env.advance(20); }
    assert(frames-start >= 56 && frames-start <= 62, `rotation at ${hz}Hz = ${frames-start} renders`);
    assert.equal(clock.frame.idleTime, phase);
    run.endDrag(); env.advance(900); assert(!clock.frame.settling);
    run.setPaused(true); env.advance(160);
    const paused = {...applied}, atPause = clock.frame.cosmeticTime, mark = frames;
    run.setCosmeticAnimated(true); run.invalidate(); env.advance(300);
    assert.deepEqual(applied, paused); assert.equal(frames, mark+1);
    assert.equal(env.pending, 0);
    run.beginDrag(); yaw += .6; run.invalidate(); env.advance(100); run.endDrag(); env.advance(100);
    assert.deepEqual(applied, paused); assert.equal(clock.frame.cosmeticTime, atPause);
    run.setActive(false); const hidden = frames;
    run.setMode("off"); run.invalidate(); env.advance(360000); assert.equal(frames, hidden); assert.deepEqual(applied, paused);
    run.setActive(true); env.advance(1000/30); assert(Object.values(applied).every(n=>n===0));
    assert.equal(clock.frame.cosmeticTime, atPause);
    assert.equal(env.pending, 0);
    run.setPaused(false); env.advance(500); assert(clock.frame.cosmeticTime > atPause && clock.frame.cosmeticTime <= atPause+500);
    run.setCosmeticAnimated(false); env.advance(100); const staticCount = frames;
    env.advance(60000); assert.equal(frames,staticCount); assert.equal(env.pending,0);
    for(let i=0;i<40;i++){run.setActive(false);run.setActive(true);run.invalidate();env.advance(18);}
    run.dispose(); const terminal = frames; run.setActive(true);run.invalidate();env.advance(60000);
    assert.equal(frames,terminal); assert.equal(env.pending,0); assert.equal(env.maxPending,1);
  }
});

test("inspection turns sample the camera before drawing and release the idle scheduler", () => {
  for (const hz of [60, 120, 144]) {
    const env = environment(hz), clock = new CharacterMotionClock("off", false, 20);
    let angle = 0, sampled = 0, steps = 0, draws = 0;
    const run = new PreviewScheduler(clock, env.driver, () => sampled = angle, () => {
      assert.equal(sampled, angle);
      draws++;
    });
    run.setActive(true);
    run.setTransition(time => {
      steps++;
      angle = Math.min(1, time / 320);
      return angle < 1;
    });
    env.advance(500);
    assert.equal(angle, 1);
    assert.ok(steps >= 19 && steps <= 21);
    assert.equal(draws, steps);
    assert.equal(env.pending, 0);
    run.setTransition(() => { angle++; return true; });
    env.advance(60);
    run.setTransition();
    const held = angle;
    env.advance(500);
    assert.equal(angle, held);
    assert.equal(env.pending, 0);
    assert.equal(env.maxPending, 1);
    run.dispose();
  }
});

test("Locker frame limits persist across input and zero only redraws on demand", () => {
  for (const invalid of [undefined, null, NaN, Infinity, "30"]) assert.equal(readLockerFps(invalid), 60);
  assert.equal(readLockerFps(121), 120);
  assert.equal(readLockerFps(-1), 0);
  for (const hz of [60, 120, 144]) {
    const env = environment(hz);
    let frames = 0;
    const run = new PreviewScheduler(new CharacterMotionClock(), env.driver, () => 0, () => frames++);
    run.setActive(true);
    for (const fps of [60, 1, 30, 75, 120]) {
      run.setFrameRate(fps);
      frames = 0;
      for (let i = 0; i < 100; i++) {
        if (i >= 50) run.input();
        env.advance(10);
      }
      assert.ok(Math.abs(frames - Math.min(fps, hz)) <= 1, `${fps} at ${hz} Hz drew ${frames}`);
    }
    run.setFrameRate(0);
    env.advance(100);
    const still = frames;
    env.advance(5000);
    assert.equal(frames, still);
    run.input();
    env.advance(500);
    assert.equal(frames, still + 1);
    assert.equal(env.pending, 0);
    run.dispose();
  }
});
