import { describe, it, expect, vi, afterEach } from 'vitest';
import { safePlay, createAudio } from '../../src/game/audio.js';

const unhandled = [];
const onUnhandled = (reason) => unhandled.push(reason);
process.on('unhandledRejection', onUnhandled);
afterEach(() => {
  unhandled.length = 0;
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('safePlay', () => {
  it('swallows a rejected play() promise (autoplay blocked)', async () => {
    const audio = { play: vi.fn(() => Promise.reject(new Error('NotAllowedError'))) };
    expect(() => safePlay(audio)).not.toThrow();
    await flush();
    expect(audio.play).toHaveBeenCalledOnce();
    expect(unhandled).toEqual([]);
  });

  it('swallows a synchronous throw', () => {
    const audio = {
      play: () => {
        throw new Error('boom');
      },
    };
    expect(() => safePlay(audio)).not.toThrow();
  });

  it('accepts a play() that returns nothing (older browsers)', () => {
    expect(() => safePlay({ play: () => undefined })).not.toThrow();
  });
});

describe('createAudio', () => {
  class FakeAudio {
    constructor(url) {
      this.url = url;
      this.listeners = {};
    }
    addEventListener(name, fn) {
      this.listeners[name] = fn;
    }
  }

  it('sets the volume and tolerates an error event from a missing asset', () => {
    const audio = createAudio('missing.mp3', 0.3, FakeAudio);
    expect(audio.url).toBe('missing.mp3');
    expect(audio.volume).toBe(0.3);
    expect(() => audio.listeners.error(new Event('error'))).not.toThrow();
  });
});
