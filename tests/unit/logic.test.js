import { describe, it, expect } from 'vitest';
import {
  rectsOverlap,
  moveRider,
  stepRiderState,
  initialState,
  applyObstacleHit,
  applyObstaclePassed,
  applyBonusCaught,
} from '../../src/game/logic.js';

const rect = (left, top, right, bottom) => ({ left, top, right, bottom });

describe('rectsOverlap', () => {
  it('detects overlapping rects', () => {
    expect(rectsOverlap(rect(0, 0, 10, 10), rect(5, 5, 15, 15))).toBe(true);
  });

  it('detects containment', () => {
    expect(rectsOverlap(rect(0, 0, 100, 100), rect(40, 40, 50, 50))).toBe(true);
  });

  it('returns false for separated rects on each side', () => {
    const a = rect(100, 100, 200, 200);
    expect(rectsOverlap(a, rect(0, 100, 50, 200))).toBe(false);
    expect(rectsOverlap(a, rect(250, 100, 300, 200))).toBe(false);
    expect(rectsOverlap(a, rect(100, 0, 200, 50))).toBe(false);
    expect(rectsOverlap(a, rect(100, 250, 200, 300))).toBe(false);
  });

  it('does not count touching edges as overlap', () => {
    expect(rectsOverlap(rect(0, 0, 10, 10), rect(10, 0, 20, 10))).toBe(false);
    expect(rectsOverlap(rect(0, 0, 10, 10), rect(0, 10, 10, 20))).toBe(false);
  });
});

describe('moveRider', () => {
  const base = { left: 100, top: 600, directionX: 0, directionY: 0, width: 120, height: 128 };

  it('stays put with no direction', () => {
    expect(moveRider(base)).toEqual({ left: 100, top: 600 });
  });

  it('applies directionX once per step', () => {
    expect(moveRider({ ...base, directionX: 6 }).left).toBe(106);
    expect(moveRider({ ...base, directionX: -6 }).left).toBe(94);
  });

  it('applies directionY once per step inside the vertical range', () => {
    expect(moveRider({ ...base, directionY: -14 }).top).toBe(586);
    expect(moveRider({ ...base, directionY: 6 }).top).toBe(606);
  });

  it('clamps to the left edge of 30', () => {
    expect(moveRider({ ...base, left: 32, directionX: -6 }).left).toBe(30);
    expect(moveRider({ ...base, left: 30, directionX: 0 }).left).toBe(30);
  });

  it('clamps to the right edge of 870 - width', () => {
    expect(moveRider({ ...base, left: 748, directionX: 6 }).left).toBe(750);
  });

  it('clamps the bottom to the ground at 700', () => {
    expect(moveRider({ ...base, top: 700, directionY: 6 }).top).toBe(700);
    expect(moveRider({ ...base, top: 697, directionY: 6 }).top).toBe(700);
  });

  it('clamps the top to 690 - height', () => {
    expect(moveRider({ ...base, top: 570, directionY: -14 }).top).toBe(690 - 128);
  });

  it('does not mutate its input', () => {
    const input = { ...base, directionX: 6 };
    moveRider(input);
    expect(input).toEqual({ ...base, directionX: 6 });
  });
});

describe('stepRiderState', () => {
  const rest = {
    left: 30,
    top: 700,
    directionX: 0,
    directionY: 6,
    width: 120,
    height: 128,
    jumpSteps: 0,
  };

  it('keeps the effective speed of the original game: 360 px in 60 steps', () => {
    let r = { ...rest, directionX: 6 };
    for (let i = 0; i < 60; i++) r = stepRiderState(r);
    expect(r.left - 30).toBe(360);
  });

  it('jumps to the apex at 562 and lands back on 700 after the rise ends', () => {
    let r = { ...rest, directionY: -14, jumpSteps: 30 };
    const tops = [];
    for (let i = 0; i < 200 && !(i > 0 && r.top === 700); i++) {
      r = stepRiderState(r);
      tops.push(r.top);
    }
    expect(Math.min(...tops)).toBe(562);
    expect(r.top).toBe(700);
    expect(tops.length).toBe(53); // same airtime as the original (53 frames at 60 Hz)
    expect(r.jumpSteps).toBe(0);
  });

  it('switches to falling exactly when the rise steps run out', () => {
    let r = { ...rest, directionY: -14, jumpSteps: 2 };
    r = stepRiderState(r);
    expect(r.directionY).toBe(-14);
    r = stepRiderState(r);
    expect(r.directionY).toBe(6);
  });
});

describe('initialState', () => {
  it('returns the fresh score and lives state', () => {
    expect(initialState()).toEqual({ score: 0, lives: 3, isGameOver: false, outcome: 'Win!' });
  });
});
describe('score and lives bookkeeping', () => {
  const start = { score: 0, lives: 3, isGameOver: false, outcome: 'Win!' };

  it('obstacle hit costs one life', () => {
    expect(applyObstacleHit(start)).toEqual({ ...start, lives: 2 });
  });

  it('losing the last life ends the game with Lose!', () => {
    expect(applyObstacleHit({ ...start, lives: 1 })).toEqual({
      ...start,
      lives: 0,
      isGameOver: true,
      outcome: 'Lose!',
    });
  });

  it('passing an obstacle gives 10 points', () => {
    expect(applyObstaclePassed({ ...start, score: 20 })).toEqual({ ...start, score: 30 });
  });

  it('reaching 100 points by passing an obstacle wins', () => {
    expect(applyObstaclePassed({ ...start, score: 90 })).toEqual({
      ...start,
      score: 100,
      isGameOver: true,
      outcome: 'Win!',
    });
  });

  it('catching a bonus gives +1 life and +5 points', () => {
    expect(applyBonusCaught({ ...start, score: 10 })).toEqual({ ...start, score: 15, lives: 4 });
  });

  it('reaching 100 points by catching a bonus wins', () => {
    expect(applyBonusCaught({ ...start, score: 95 })).toEqual({
      ...start,
      score: 100,
      lives: 4,
      isGameOver: true,
      outcome: 'Win!',
    });
  });

  it('a win after a loss overwrites the outcome (current behavior)', () => {
    const lost = applyObstacleHit({ ...start, lives: 1 });
    expect(applyObstaclePassed({ ...lost, score: 90 }).outcome).toBe('Win!');
  });

  it('does not mutate its input', () => {
    const input = { ...start };
    applyObstacleHit(input);
    applyObstaclePassed(input);
    applyBonusCaught(input);
    expect(input).toEqual(start);
  });
});
