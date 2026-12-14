// Time-based spawner. The next interval is a random value in [minMs, maxMs), counted down by the
// fixed timestep, so the spawn rate does not depend on the screen refresh rate.
// `rng` is injectable (returns [0, 1)) so tests are deterministic.
export function createSpawner({ minMs, maxMs, rng = Math.random }) {
  const draw = () => minMs + rng() * (maxMs - minMs);
  let remaining = draw();
  return {
    // Advances the clock by dtMs. Returns 1 when a spawn is due, otherwise 0 (never more than one).
    update(dtMs) {
      remaining -= dtMs;
      if (remaining > 0) return 0;
      remaining += draw();
      return 1;
    },
    reset() {
      remaining = draw();
    },
  };
}
