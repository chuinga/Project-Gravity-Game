// Pure mapping helpers for tilt controls. No DOM access, so they are unit tested.

export function normalizeAngle(angle) {
  const a = Number(angle);
  if (!Number.isFinite(a)) return 0;
  return (((Math.round(a / 90) * 90) % 360) + 360) % 360;
}

// Degrees of tilt along the screen's horizontal axis. Positive = right side of the screen down.
// Returns null when the sensor gave no usable values.
export function screenTilt(beta, gamma, screenAngle = 0) {
  if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return null;
  switch (normalizeAngle(screenAngle)) {
    case 90:
      return beta;
    case 180:
      return -gamma;
    case 270:
      return -beta;
    default:
      return gamma;
  }
}

export function clamp(value, max) {
  return Math.max(-max, Math.min(max, value));
}

// Exponential smoothing. alpha 1 = no smoothing.
export function smooth(previous, next, alpha) {
  if (previous === null || previous === undefined) return next;
  return previous + alpha * (next - previous);
}

// -1 (left), 0 (centre) or 1 (right). Values inside the dead zone map to 0.
export function tiltToDirection(tilt, deadZone) {
  if (tilt > deadZone) return 1;
  if (tilt < -deadZone) return -1;
  return 0;
}

// 'granted' | 'denied' | 'unavailable'. iOS needs requestPermission() called from a user gesture.
export async function requestTiltPermission(eventClass) {
  if (!eventClass) return 'unavailable';
  if (typeof eventClass.requestPermission !== 'function') return 'granted';
  try {
    const result = await eventClass.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export const TILT_MESSAGES = {
  denied: 'Tilt permission denied. Use the on-screen arrows or the keyboard.',
  unavailable: 'Tilt sensor not available. Use the on-screen arrows or the keyboard.',
};

// What to do after a permission/sensor result: enable tilt, or fall back and show a message.
export function fallbackFor(status, hasTouch) {
  if (status === 'granted') return { tilt: true, onScreenArrows: false, message: null };
  return {
    tilt: false,
    onScreenArrows: hasTouch,
    message: TILT_MESSAGES[status] ?? TILT_MESSAGES.unavailable,
  };
}
