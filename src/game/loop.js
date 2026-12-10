import { STEP_MS, MAX_FRAME_MS } from '../config.js';

// Fixed-timestep loop. Game logic (`step`) runs a whole number of times per animation frame so
// the game speed is the same on 60, 120 and 144 Hz screens. `render` runs once per frame.
// Time and animation-frame functions are injected so the loop can be tested without a browser.
const EPSILON_MS = 1e-6; // absorbs floating point error in frame timestamps

export function createLoop({
  step,
  render,
  now = () => performance.now(),
  request = (cb) => requestAnimationFrame(cb),
  cancel = (id) => cancelAnimationFrame(id),
  stepMs = STEP_MS,
  maxFrameMs = MAX_FRAME_MS,
}) {
  let running = false;
  let handle = null;
  let last = 0;
  let accumulator = 0;

  function frame(timestamp) {
    if (!running) return;
    handle = null;
    const time = timestamp ?? now();
    accumulator += Math.min(Math.max(time - last, 0), maxFrameMs);
    last = time;
    while (running && accumulator >= stepMs - EPSILON_MS) {
      step();
      accumulator -= stepMs;
    }
    if (running) {
      render();
      handle = request(frame);
    }
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = now(); // no catch-up for the time spent stopped
      accumulator = 0;
      handle = request(frame);
    },
    stop() {
      running = false;
      if (handle !== null) cancel(handle);
      handle = null;
    },
    isRunning: () => running,
  };
}
