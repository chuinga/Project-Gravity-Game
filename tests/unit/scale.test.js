import { describe, it, expect } from 'vitest';
import { computeStageScale, STAGE_WIDTH, STAGE_HEIGHT } from '../../src/layout/scale.js';

describe('computeStageScale', () => {
  it('never enlarges the stage', () => {
    expect(computeStageScale(3000, 3000)).toBe(1);
    expect(computeStageScale(STAGE_WIDTH, STAGE_HEIGHT)).toBe(1);
  });
  it('is limited by height on a laptop', () => {
    expect(computeStageScale(1280, 720)).toBeCloseTo(720 / STAGE_HEIGHT);
  });
  it('is limited by width on a portrait phone', () => {
    expect(computeStageScale(390, 844)).toBeCloseTo(390 / STAGE_WIDTH);
  });
  it('is limited by height on a landscape phone', () => {
    expect(computeStageScale(844, 390)).toBeCloseTo(390 / STAGE_HEIGHT);
  });
  it('falls back to 1 for invalid sizes', () => {
    expect(computeStageScale(0, 500)).toBe(1);
    expect(computeStageScale(NaN, 500)).toBe(1);
  });
});
