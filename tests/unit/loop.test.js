import { describe, it, expect } from 'vitest';
import { createLoop } from '../../src/game/loop.js';
import { createSpawner } from '../../src/game/spawner.js';
import { stepRiderState } from '../../src/game/logic.js';
import {
  STEP_MS,
  MAX_FRAME_MS,
  SPAWN,
  RIDER_SPEED_X,
  JUMP_SPEED,
  FALL_SPEED,
} from '../../src/config.js';

// Runs the loop for `seconds` of fake wall time at `hz` frames per second.
function drive(hz, seconds, { step, render = () => {} }) {
  let pending = null;
  let cancelled = 0;
  const loop = createLoop({
    step,
    render,
    now: () => 0,
    request: (cb) => {
      pending = cb;
      return 1;
    },
    cancel: () => {
      pending = null;
      cancelled++;
    },
  });
  loop.start();
  const frames = Math.round(seconds * hz);
  for (let i = 1; i <= frames && pending; i++) {
    const cb = pending;
    pending = null;
    cb((i * 1000) / hz);
  }
  return { loop, cancelled: () => cancelled, hasPending: () => pending !== null };
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('fixed-timestep loop', () => {
  it('runs the same number of steps after 10 s at 60, 120 and 144 Hz', () => {
    const counts = [60, 120, 144].map((hz) => {
      let steps = 0;
      drive(hz, 10, { step: () => steps++ });
      return steps;
    });
    expect(counts).toEqual([600, 600, 600]);
  });

  it('renders once per animation frame, not once per step', () => {
    let renders = 0;
    drive(144, 1, { step: () => {}, render: () => renders++ });
    expect(renders).toBe(144);
  });

  it('gives the same game state at 60, 120 and 144 Hz', () => {
    const run = (hz) => {
      let rider = {
        left: 30,
        top: 700,
        directionX: RIDER_SPEED_X,
        directionY: FALL_SPEED,
        width: 120,
        height: 128,
        jumpSteps: 0,
      };
      const rng = mulberry32(7);
      const obstacle = createSpawner({ ...SPAWN.obstacle, rng });
      const bonus = createSpawner({ ...SPAWN.bonus, rng });
      let t = 0;
      let obstacles = 0;
      let bonuses = 0;
      drive(hz, 60, {
        step: () => {
          t += STEP_MS;
          if (Math.abs(t - 1000) < STEP_MS / 2)
            rider = { ...rider, directionY: JUMP_SPEED, jumpSteps: 30 };
          if (Math.abs(t - 40000) < STEP_MS / 2) rider = { ...rider, directionX: -RIDER_SPEED_X };
          rider = stepRiderState(rider);
          obstacles += obstacle.update(STEP_MS);
          bonuses += bonus.update(STEP_MS);
        },
      });
      return { left: rider.left, top: rider.top, obstacles, bonuses };
    };
    const at60 = run(60);
    expect(at60.obstacles).toBeGreaterThan(5);
    expect(run(120)).toEqual(at60);
    expect(run(144)).toEqual(at60);
  });

  it('caps a very long frame at MAX_FRAME_MS', () => {
    let steps = 0;
    let pending = null;
    const loop = createLoop({
      step: () => steps++,
      render: () => {},
      now: () => 0,
      request: (cb) => {
        pending = cb;
        return 1;
      },
      cancel: () => {},
    });
    loop.start();
    pending(0);
    pending(60_000); // tab was frozen for a minute
    expect(steps).toBe(Math.round(MAX_FRAME_MS / STEP_MS));
  });

  it('stop() cancels the pending frame and stops stepping', () => {
    let steps = 0;
    const { loop, cancelled, hasPending } = drive(60, 1, { step: () => steps++ });
    const before = steps;
    loop.stop();
    expect(cancelled()).toBe(1);
    expect(hasPending()).toBe(false);
    expect(loop.isRunning()).toBe(false);
    expect(steps).toBe(before);
  });

  it('stopping inside a step ends the frame without further steps or a render', () => {
    let steps = 0;
    let renders = 0;
    let loopRef;
    let pending = null;
    loopRef = createLoop({
      step: () => {
        steps++;
        if (steps === 2) loopRef.stop();
      },
      render: () => renders++,
      now: () => 0,
      request: (cb) => {
        pending = cb;
        return 1;
      },
      cancel: () => {},
    });
    loopRef.start();
    pending(0);
    pending(100); // 6 steps due
    expect(steps).toBe(2);
    expect(renders).toBe(1); // only the first frame
  });

  it('restarting after a stop does not catch up the stopped time', () => {
    let steps = 0;
    let pending = null;
    let clock = 0;
    const loop = createLoop({
      step: () => steps++,
      render: () => {},
      now: () => clock,
      request: (cb) => {
        pending = cb;
        return 1;
      },
      cancel: () => {
        pending = null;
      },
    });
    loop.start();
    pending(0);
    loop.stop();
    clock = 5000;
    loop.start();
    pending(5000);
    expect(steps).toBe(0);
  });
});
