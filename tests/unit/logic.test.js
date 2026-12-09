import { describe, it, expect } from 'vitest';
import {
  rectsOverlap,
  moveRider,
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

  it('applies directionX twice per frame (current behavior)', () => {
    expect(moveRider({ ...base, directionX: 3 }).left).toBe(106);
    expect(moveRider({ ...base, directionX: -3 }).left).toBe(94);
  });

  it('applies directionY twice per frame when inside the vertical range (current behavior)', () => {
    expect(moveRider({ ...base, directionY: -7 }).top).toBe(586);
    expect(moveRider({ ...base, directionY: 3 }).top).toBe(606);
  });

  it('clamps to the left edge of 30', () => {
    expect(moveRider({ ...base, left: 10, directionX: -3 }).left).toBe(30 - 3);
    expect(moveRider({ ...base, left: 30, directionX: 0 }).left).toBe(30);
  });

  it('clamps to the right edge of 870 - width', () => {
    expect(moveRider({ ...base, left: 800, directionX: 3 }).left).toBe(750);
  });

  it('clamps the bottom to 690', () => {
    expect(moveRider({ ...base, top: 700, directionY: 3 }).top).toBe(690 + 3);
  });

  it('clamps the top to 690 - height', () => {
    expect(moveRider({ ...base, top: 500, directionY: -7 }).top).toBe(690 - 128);
  });

  it('does not mutate its input', () => {
    const input = { ...base, directionX: 3 };
    moveRider(input);
    expect(input).toEqual({ ...base, directionX: 3 });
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
