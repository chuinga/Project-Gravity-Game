import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { startTilt } from '../../src/input/touch.js';
import { TILT_NO_SIGNAL_MS } from '../../src/config.js';

function makeWindow({ permission = 'granted', angle = 0 } = {}) {
  const listeners = new Set();
  const classes = new Set();
  return {
    listeners,
    classes,
    screen: { orientation: { angle } },
    matchMedia: () => ({ matches: true }),
    DeviceOrientationEvent: { requestPermission: () => Promise.resolve(permission) },
    addEventListener: (name, fn) => name === 'deviceorientation' && listeners.add(fn),
    removeEventListener: (name, fn) => name === 'deviceorientation' && listeners.delete(fn),
    document: {
      body: { classList: { add: (c) => classes.add(c) } },
      getElementById: () => null,
    },
    fire(beta, gamma) {
      listeners.forEach((fn) => fn({ beta, gamma }));
    },
  };
}

const makeGame = () => ({ rider: { directionX: 0, element: { style: {} } } });

describe('startTilt', () => {
  let stopCurrent;
  beforeEach(() => {
    vi.useFakeTimers();
    stopCurrent = null;
  });
  afterEach(() => {
    stopCurrent?.();
    vi.useRealTimers();
  });

  const start = async (win, game) => {
    const tilt = startTilt(() => game, win);
    stopCurrent = tilt.stop;
    return { tilt, status: await tilt.status };
  };

  it('is unavailable without a touch screen', async () => {
    const win = makeWindow();
    win.matchMedia = () => ({ matches: false });
    const { status } = await start(win, makeGame());
    expect(status).toBe('unavailable');
    expect(win.listeners.size).toBe(0);
  });

  it('wires the listener when permission is granted and moves the rider on tilt', async () => {
    const win = makeWindow();
    const game = makeGame();
    const { status } = await start(win, game);
    expect(status).toBe('granted');
    expect(win.listeners.size).toBe(1);
    win.fire(80, 30); // right
    expect(game.rider.directionX).toBe(6);
    win.fire(80, -45);
    for (let i = 0; i < 30; i++) win.fire(80, -45); // smoothing needs a few events to cross
    expect(game.rider.directionX).toBe(-6);
    for (let i = 0; i < 40; i++) win.fire(80, 0);
    expect(game.rider.directionX).toBe(0);
  });

  it('shows the fallback and stops listening when the permission is denied', async () => {
    const win = makeWindow({ permission: 'denied' });
    const { status } = await start(win, makeGame());
    expect(status).toBe('denied');
    expect(win.listeners.size).toBe(0);
    expect(win.classes.has('tilt-fallback')).toBe(true);
  });

  it('removes the listener and falls back when no usable event arrives in time', async () => {
    const win = makeWindow();
    await start(win, makeGame());
    expect(win.listeners.size).toBe(1);
    vi.advanceTimersByTime(TILT_NO_SIGNAL_MS + 1);
    expect(win.listeners.size).toBe(0);
    expect(win.classes.has('tilt-fallback')).toBe(true);
  });

  it('keeps listening when a usable event arrived before the timeout', async () => {
    const win = makeWindow();
    await start(win, makeGame());
    win.fire(80, 5);
    vi.advanceTimersByTime(TILT_NO_SIGNAL_MS + 1);
    expect(win.listeners.size).toBe(1);
    expect(win.classes.has('tilt-fallback')).toBe(false);
  });

  it('resets the smoothing when the screen rotates', async () => {
    const win = makeWindow();
    const game = makeGame();
    await start(win, game);
    win.fire(80, 30);
    expect(game.rider.directionX).toBe(6);
    // Rotate to landscape: a neutral reading must count immediately, not average with the old 30.
    win.screen.orientation.angle = 90;
    win.fire(0, 0);
    expect(game.rider.directionX).toBe(0);
  });

  it('a second startTilt stops the first session', async () => {
    const win = makeWindow();
    const first = await start(win, makeGame());
    expect(win.listeners.size).toBe(1);
    const second = await start(win, makeGame());
    expect(win.listeners.size).toBe(1);
    first.tilt.stop();
    expect(win.listeners.size).toBe(1); // stopping the old session leaves the new one alone
    second.tilt.stop();
    expect(win.listeners.size).toBe(0);
  });

  it('stop() removes the listener and the pending timer', async () => {
    const win = makeWindow();
    const { tilt } = await start(win, makeGame());
    tilt.stop();
    expect(win.listeners.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
