import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Game } from '../../src/game/Game.js';
import { createJump } from '../../src/input/touch.js';
import { JUMP_RISE_STEPS, STEP_MS, SPAWN } from '../../src/config.js';

// Minimal DOM stand-ins: enough for Game, Rider, Obstacle and Bonus.
function makeEnvironment() {
  const elements = {};
  const el = (id) => (elements[id] ??= { id, style: {}, innerText: '', children: [] });
  const stage = el('game-screen');
  stage.appendChild = (child) => stage.children.push(child);
  const listeners = new Set();
  const frames = [];
  const audios = [];
  class FakeAudio {
    constructor(url) {
      this.url = url;
      this.paused = true;
      this.currentTime = 0;
      audios.push(this);
    }
    addEventListener() {}
    pause() {
      this.paused = true;
    }
    play() {
      this.paused = false;
      return Promise.reject(new Error('NotAllowedError'));
    }
  }
  const doc = {
    hidden: false,
    getElementById: el,
    createElement: () => {
      const img = {
        style: {},
        remove: () =>
          stage.children.splice(
            0,
            stage.children.length,
            ...stage.children.filter((c) => c !== img),
          ),
      };
      img.getBoundingClientRect = () => ({
        left: parseFloat(img.style.left),
        top: parseFloat(img.style.top),
        right: parseFloat(img.style.left) + parseFloat(img.style.width),
        bottom: parseFloat(img.style.top) + parseFloat(img.style.height),
      });
      return img;
    },
    addEventListener: (name, fn) => listeners.add(fn),
    removeEventListener: (name, fn) => listeners.delete(fn),
    body: { classList: { remove() {}, add() {} } },
  };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('performance', { now: () => 0 });
  vi.stubGlobal('requestAnimationFrame', (cb) => frames.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => frames.splice(0, frames.length));
  return { stage, listeners, frames, audios, elements, doc };
}

describe('Game destroy and restart', () => {
  let env;
  beforeEach(() => {
    vi.useFakeTimers();
    env = makeEnvironment();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('removes its listener, pending frame, audio and every object from the stage', () => {
    const game = new Game();
    game.start();
    game.step();
    // force an obstacle and a bonus onto the stage
    game.obstacleSpawner.update(1e9);
    game.bonusSpawner.update(1e9);
    game.step();
    expect(env.stage.children.length).toBe(3); // rider, obstacle, bonus
    expect(env.listeners.size).toBe(1);
    expect(env.frames.length).toBe(1);
    game.destroy();
    expect(env.stage.children.length).toBe(0);
    expect(env.listeners.size).toBe(0);
    expect(env.frames.length).toBe(0);
    expect(game.loop.isRunning()).toBe(false);
    expect(env.audios.every((a) => a.paused && a.currentTime === 0)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('a new game after a destroyed one starts from the initial state', () => {
    const first = new Game();
    first.start();
    first.update((s) => ({ ...s, score: 50, lives: 1 }));
    first.destroy();
    const second = new Game();
    second.start();
    expect([second.score, second.lives, second.isGameOver, second.outcome]).toEqual([
      0,
      3,
      false,
      'Win!',
    ]);
    expect(second.rider.left).toBe(30);
    expect(second.rider.top).toBe(700);
    expect(env.stage.children.length).toBe(1);
    second.destroy();
  });

  it('game over stops the loop and leaves nothing running', () => {
    const game = new Game();
    game.start();
    game.update((s) => ({ ...s, isGameOver: true, outcome: 'Lose!' }));
    game.step();
    expect(game.loop.isRunning()).toBe(false);
    expect(env.elements['game-end'].style.display).toBe('block');
    expect(env.elements.outcome.innerText).toBe('Lose!');
    expect(vi.getTimerCount()).toBe(0);
    game.destroy();
  });

  it('a rejected audio play() does not raise an unhandled rejection', async () => {
    const unhandled = [];
    const handler = (reason) => unhandled.push(reason);
    process.on('unhandledRejection', handler);
    const game = new Game();
    game.start();
    await vi.advanceTimersByTimeAsync(10);
    process.off('unhandledRejection', handler);
    expect(unhandled).toEqual([]);
    game.destroy();
  });

  it('spawns obstacles over time without any timer', () => {
    const game = new Game();
    game.start();
    const steps = Math.ceil(SPAWN.obstacle.maxMs / STEP_MS) + 1;
    for (let i = 0; i < steps; i++) game.step();
    expect(env.stage.children.length).toBeGreaterThan(1); // rider plus a spawned object
    expect(vi.getTimerCount()).toBe(0);
    game.destroy();
  });
});

describe('jump timer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('press starts a step-driven rise and uses no setTimeout', () => {
    const rider = { directionY: 6, jumpSteps: 0 };
    const jump = createJump(() => ({ rider }));
    jump.press();
    expect(rider.directionY).toBe(-14);
    expect(rider.jumpSteps).toBe(JUMP_RISE_STEPS);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reset() lets a new game jump even if the key was held at game over', () => {
    const rider = { directionY: 6, jumpSteps: 0 };
    const jump = createJump(() => ({ rider }));
    jump.press();
    jump.reset();
    rider.directionY = 6;
    jump.press();
    expect(rider.directionY).toBe(-14);
  });
});
