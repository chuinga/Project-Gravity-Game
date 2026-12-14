// Headless gameplay measurements, used to prove the gameplay fixes keep the game's feel.
//
// Usage:
//   node scripts/measure-gameplay.mjs --model legacy   # the original per-frame code (60 Hz only)
//   node scripts/measure-gameplay.mjs --model current  # src/ modules, fixed timestep at 60/120/144 Hz
//
// Measures: rider distance per second (hold right 1 s), jump trajectory, object speed and the mean
// spawn interval of obstacles and bonuses. Seeded RNG, so the output is reproducible.

const model = process.argv.includes('--model')
  ? process.argv[process.argv.indexOf('--model') + 1]
  : 'current';

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// ---- legacy model: verbatim copy of the pre-fix code (src/game/logic.js, Game.gameLoop, touch.js)
function legacyMoveRider({ left, top, directionX, directionY, width, height }) {
  if (left >= 30) left += directionX;
  else left = 30;
  if (left <= 870 - width) left += directionX;
  else left = 870 - width;
  if (top <= 690) top += directionY;
  else top = 690;
  if (top >= 690 - height) top += directionY;
  else top = 690 - height;
  return { left, top };
}
const LEGACY = { speedX: 3, jump: -7, fall: 3, objectSpeed: 3, framesPerSecond: 60 };

function legacyFrame(rider) {
  const { left, top } = legacyMoveRider(rider);
  rider.left = left;
  rider.top = top === 693 ? 700 : top; // the old `top === 693` workaround in Game.gameLoop
}

function legacyMeasure() {
  const out = { model: 'legacy', hz: 60 };
  // (a) hold right for 1 s (60 frames) from the start position
  const r = {
    left: 30,
    top: 700,
    directionX: LEGACY.speedX,
    directionY: LEGACY.fall,
    width: 120,
    height: 128,
  };
  for (let i = 0; i < 60; i++) legacyFrame(r);
  out.distanceRightPerSecond = r.left - 30;
  // (b) jump from rest: rise for JUMP_RISE_MS = 500 ms (30 frames), then fall
  const j = { left: 30, top: 700, directionX: 0, directionY: LEGACY.fall, width: 120, height: 128 };
  legacyFrame(j);
  const tops = [];
  j.directionY = LEGACY.jump;
  for (let f = 1; f <= 200; f++) {
    if (f === 31) j.directionY = LEGACY.fall; // setTimeout(500 ms) fires after 30 frames
    legacyFrame(j);
    tops.push(j.top);
    if (j.top === 700) break;
  }
  out.jump = {
    apex: Math.min(...tops),
    frames: tops.length,
    durationMs: round((tops.length / 60) * 1000),
    firstTops: tops.slice(0, 6),
  };
  // (c) objects
  out.objectSpeedPxPerSecond = LEGACY.objectSpeed * 60;
  // (d) spawn intervals: `animateId % random === k`, animateId = rAF handle (+1 per frame), new random every frame
  const rng = mulberry32(12345);
  const rnd = (min, max) => Math.floor(rng() * (max - min)) + min;
  const frames = 6_000_000;
  let obstacles = 0;
  let bonuses = 0;
  for (let id = 10; id < 10 + frames; id++) {
    if (id % rnd(200, 400) === 2) obstacles++;
    if (id % rnd(500, 1000) === 1) bonuses++;
  }
  const seconds = frames / 60;
  out.spawn = {
    simulatedSeconds: seconds,
    obstacles,
    bonuses,
    obstacleMeanIntervalS: round(seconds / obstacles),
    bonusMeanIntervalS: round(seconds / bonuses),
  };
  return out;
}

// ---- current model: the real src/ modules driven by the fixed-timestep loop
async function currentMeasure(hz, load) {
  const { createLoop } = await load('/src/game/loop.js');
  const { createSpawner } = await load('/src/game/spawner.js');
  const { stepRiderState } = await load('/src/game/logic.js');
  const cfg = await load('/src/config.js');

  // Drives `onStep` for `seconds` of wall time at `hz` frames per second.
  function run(seconds, onStep) {
    let t = 0;
    let pending = null;
    const loop = createLoop({
      step: onStep,
      render: () => {},
      now: () => t,
      request: (cb) => {
        pending = cb;
        return 1;
      },
      cancel: () => {
        pending = null;
      },
    });
    loop.start();
    const frames = Math.round(seconds * hz);
    for (let i = 1; i <= frames && pending; i++) {
      t = (i * 1000) / hz;
      const cb = pending;
      pending = null;
      cb(t);
    }
    loop.stop();
  }

  const out = { model: 'current', hz };
  const base = {
    left: 30,
    top: 700,
    directionX: 0,
    directionY: cfg.FALL_SPEED,
    width: 120,
    height: 128,
    jumpSteps: 0,
  };
  // (a) hold right for 1 s
  let r = { ...base, directionX: cfg.RIDER_SPEED_X };
  run(1, () => {
    r = stepRiderState(r);
  });
  out.distanceRightPerSecond = round(r.left - 30);
  // (b) jump from rest
  r = {
    ...base,
    directionY: cfg.JUMP_SPEED,
    jumpSteps: Math.round(cfg.JUMP_RISE_MS / cfg.STEP_MS),
  };
  const tops = [];
  let landed = false;
  run(3, () => {
    if (landed) return;
    r = stepRiderState(r);
    tops.push(r.top);
    if (r.top === 700) landed = true;
  });
  out.jump = {
    apex: Math.min(...tops),
    frames: tops.length,
    durationMs: round((tops.length / 60) * 1000),
    firstTops: tops.slice(0, 6),
  };
  // (c) objects: OBJECT_SPEED px per step
  let x = 0;
  run(1, () => {
    x += cfg.OBJECT_SPEED;
  });
  out.objectSpeedPxPerSecond = round(x);
  // (d) spawn intervals over a long simulated time
  const rng = mulberry32(12345);
  const obstacle = createSpawner({ ...cfg.SPAWN.obstacle, rng });
  const bonus = createSpawner({ ...cfg.SPAWN.bonus, rng });
  let obstacles = 0;
  let bonuses = 0;
  const seconds = 100_000;
  run(seconds, () => {
    obstacles += obstacle.update(cfg.STEP_MS);
    bonuses += bonus.update(cfg.STEP_MS);
  });
  out.spawn = {
    simulatedSeconds: seconds,
    obstacles,
    bonuses,
    obstacleMeanIntervalS: round(seconds / obstacles),
    bonusMeanIntervalS: round(seconds / bonuses),
  };
  return out;
}

let results;
if (model === 'legacy') {
  results = [legacyMeasure()];
} else {
  // Vite loads the modules, so `import.meta.env` in src/config.js works outside the browser.
  const { createServer } = await import('vite');
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  const load = (path) => server.ssrLoadModule(path);
  results = [
    await currentMeasure(60, load),
    await currentMeasure(120, load),
    await currentMeasure(144, load),
  ];
  await server.close();
}
console.log(JSON.stringify(results, null, 2));
