import { describe, it, expect, vi } from 'vitest';
import {
  normalizeAngle,
  screenTilt,
  clamp,
  smooth,
  tiltToDirection,
  requestTiltPermission,
  fallbackFor,
} from '../../src/input/tilt-math.js';

describe('screenTilt', () => {
  it('uses gamma in portrait', () => {
    expect(screenTilt(80, 12, 0)).toBe(12);
  });
  it('uses beta in landscape and flips for the other landscape', () => {
    expect(screenTilt(15, 70, 90)).toBe(15);
    expect(screenTilt(15, -70, 270)).toBe(-15);
    expect(screenTilt(15, 70, -90)).toBe(-15);
  });
  it('flips gamma upside down', () => {
    expect(screenTilt(0, 10, 180)).toBe(-10);
  });
  it('returns null without sensor values', () => {
    expect(screenTilt(null, null, 0)).toBeNull();
    expect(screenTilt(NaN, 3, 0)).toBeNull();
  });
  it('normalizes angles', () => {
    expect(normalizeAngle(-90)).toBe(270);
    expect(normalizeAngle(undefined)).toBe(0);
  });
});

describe('dead zone', () => {
  it('maps small tilts to 0 and large to a direction', () => {
    expect(tiltToDirection(0, 8)).toBe(0);
    expect(tiltToDirection(8, 8)).toBe(0);
    expect(tiltToDirection(-8, 8)).toBe(0);
    expect(tiltToDirection(8.1, 8)).toBe(1);
    expect(tiltToDirection(-20, 8)).toBe(-1);
  });
});

describe('smoothing', () => {
  it('starts at the first value', () => {
    expect(smooth(null, 10, 0.2)).toBe(10);
  });
  it('moves a fraction toward the new value', () => {
    expect(smooth(0, 10, 0.2)).toBeCloseTo(2);
  });
  it('absorbs a single spike inside the dead zone', () => {
    let v = 0;
    v = smooth(v, 30, 0.2);
    expect(tiltToDirection(v, 8)).toBe(0);
    v = smooth(v, 0, 0.2);
    expect(tiltToDirection(v, 8)).toBe(0);
  });
  it('reaches a direction with sustained tilt', () => {
    let v = 0;
    for (let i = 0; i < 10; i++) v = smooth(v, 25, 0.2);
    expect(tiltToDirection(v, 8)).toBe(1);
  });
  it('clamps', () => {
    expect(clamp(90, 45)).toBe(45);
    expect(clamp(-90, 45)).toBe(-45);
  });
});

describe('permission', () => {
  it('is unavailable without the API', async () => {
    expect(await requestTiltPermission(undefined)).toBe('unavailable');
  });
  it('is granted where no permission API exists (Android)', async () => {
    expect(await requestTiltPermission({})).toBe('granted');
  });
  it('maps iOS results', async () => {
    expect(
      await requestTiltPermission({ requestPermission: vi.fn().mockResolvedValue('granted') }),
    ).toBe('granted');
    expect(
      await requestTiltPermission({ requestPermission: vi.fn().mockResolvedValue('denied') }),
    ).toBe('denied');
  });
  it('treats a rejection as denied', async () => {
    expect(
      await requestTiltPermission({ requestPermission: vi.fn().mockRejectedValue(new Error('x')) }),
    ).toBe('denied');
  });
});

describe('fallback', () => {
  it('enables tilt when granted', () => {
    expect(fallbackFor('granted', true)).toEqual({
      tilt: true,
      onScreenArrows: false,
      message: null,
    });
  });
  it('shows arrows and a message on touch when denied', () => {
    const r = fallbackFor('denied', true);
    expect(r.tilt).toBe(false);
    expect(r.onScreenArrows).toBe(true);
    expect(r.message).toMatch(/denied/);
  });
  it('shows only a message without touch', () => {
    const r = fallbackFor('unavailable', false);
    expect(r.onScreenArrows).toBe(false);
    expect(r.message).toMatch(/not available/);
  });
});
