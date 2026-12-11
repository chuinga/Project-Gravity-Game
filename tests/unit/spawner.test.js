import { describe, it, expect } from 'vitest';
import { createSpawner } from '../../src/game/spawner.js';
import { STEP_MS, SPAWN } from '../../src/config.js';

const sequence = (values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('createSpawner', () => {
  it('does not spawn at t=0 and spawns when the drawn interval has passed', () => {
    const spawner = createSpawner({ minMs: 1000, maxMs: 2000, rng: sequence([0, 0.5]) });
    expect(spawner.update(0)).toBe(0);
    expect(spawner.update(999)).toBe(0);
    expect(spawner.update(1)).toBe(1); // first interval = 1000 ms
    expect(spawner.update(1499)).toBe(0); // second interval = 1500 ms
    expect(spawner.update(1)).toBe(1);
  });

  it('is deterministic for a seeded rng', () => {
    const times = (seed) => {
      const s = createSpawner({ ...SPAWN.obstacle, rng: mulberry32(seed) });
      const out = [];
      for (let step = 1; step <= 60 * 120; step++) if (s.update(STEP_MS)) out.push(step);
      return out;
    };
    expect(times(1)).toEqual(times(1));
    expect(times(1)).not.toEqual(times(2));
  });

  it('never returns more than one spawn per update, even after a huge dt', () => {
    const s = createSpawner({ minMs: 10, maxMs: 20, rng: () => 0 });
    expect(s.update(100000)).toBe(1);
  });

  it('keeps the original mean spawn interval (obstacle 4.75 s, bonus 12.2 s) within 5 %', () => {
    const mean = (range, original) => {
      const s = createSpawner({ ...range, rng: mulberry32(42) });
      let spawns = 0;
      const steps = 60 * 200_000;
      for (let i = 0; i < steps; i++) spawns += s.update(STEP_MS);
      const meanS = steps / 60 / spawns;
      expect(Math.abs(meanS - original) / original).toBeLessThan(0.05);
    };
    mean(SPAWN.obstacle, 4.75);
    mean(SPAWN.bonus, 12.21);
  });

  it('reset() draws a new interval', () => {
    const s = createSpawner({ minMs: 1000, maxMs: 2000, rng: sequence([0, 0.9]) });
    s.update(900);
    s.reset(); // new interval = 1900 ms
    expect(s.update(1800)).toBe(0);
    expect(s.update(100)).toBe(1);
  });
});
