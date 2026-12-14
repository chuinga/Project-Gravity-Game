import {
  RIDER_SPEED_X,
  JUMP_SPEED,
  FALL_SPEED,
  JUMP_RISE_STEPS,
  TILT_DEAD_ZONE_DEG,
  TILT_SMOOTHING,
  TILT_MAX_DEG,
  TILT_NO_SIGNAL_MS,
} from '../config.js';
import {
  screenTilt,
  clamp,
  smooth,
  tiltToDirection,
  requestTiltPermission,
  fallbackFor,
} from './tilt-math.js';

const ROTATION = { '-1': 'rotate(350deg)', 0: 'rotate(360deg)', 1: 'rotate(5deg)' };

// Sets horizontal movement (-1, 0, 1) on the rider, same values the keyboard used.
export function setDirection(game, dir) {
  if (!game || !game.rider) return;
  game.rider.directionX = dir * RIDER_SPEED_X;
  game.rider.element.style.transform = ROTATION[dir];
}

// Jump shared by keyboard and touch button. press() starts a jump, release() ends the key hold.
// The rise is counted in game steps by the rider (no setTimeout), so it cannot outlive a game.
export function createJump(getGame) {
  let isJumping = false;
  return {
    press() {
      const game = getGame();
      if (!game || !game.rider || isJumping) return;
      const rider = game.rider;
      rider.jumpSteps = JUMP_RISE_STEPS;
      rider.directionY = JUMP_SPEED;
      isJumping = true;
    },
    release() {
      const game = getGame();
      if (!game || !game.rider) return;
      game.rider.directionY = FALL_SPEED;
      isJumping = false;
    },
    // Forgets a jump in progress (new game).
    reset() {
      isJumping = false;
    },
  };
}
// Holds a button with pointer events. Each pointer is tracked, so other fingers do not interfere.
export function bindHoldButton(element, { onPress, onRelease }) {
  const active = new Set();
  element.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (element.setPointerCapture) {
      try {
        element.setPointerCapture(event.pointerId);
      } catch {
        // pointer already gone
      }
    }
    active.add(event.pointerId);
    if (active.size === 1) onPress();
  });
  const end = (event) => {
    if (!active.delete(event.pointerId)) return;
    if (active.size === 0) onRelease();
  };
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
  element.addEventListener('lostpointercapture', end);
  element.addEventListener('contextmenu', (event) => event.preventDefault());
}

export function showMessage(text, doc = document) {
  const el = doc.getElementById('input-message');
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => {
    el.hidden = true;
  }, 5000);
}

export function isTouchDevice(win = window) {
  return !!(win.matchMedia && win.matchMedia('(pointer: coarse)').matches);
}

let activeTilt = null;

// Call from the Start button click handler. Requests permission synchronously inside the gesture.
// Returns { status, stop }: `status` resolves to 'granted' | 'denied' | 'unavailable', `stop()`
// removes the listener and timer. Only one tilt session is active: a new call stops the old one.
export function startTilt(getGame, win = window) {
  if (activeTilt) activeTilt.stop();
  const hasTouch = isTouchDevice(win);
  if (!hasTouch && !('ontouchstart' in win)) {
    return { status: Promise.resolve('unavailable'), stop() {} };
  }
  let stopped = false;
  let noSignalTimer = null;
  let onOrientation = null;
  const stop = () => {
    stopped = true;
    clearTimeout(noSignalTimer);
    if (onOrientation) win.removeEventListener('deviceorientation', onOrientation);
    onOrientation = null;
    if (activeTilt === session) activeTilt = null;
  };
  const session = { stop };
  activeTilt = session;
  const permission = requestTiltPermission(win.DeviceOrientationEvent);
  const status = permission.then((result) => {
    if (stopped) return result;
    if (result !== 'granted') {
      applyFallback(fallbackFor(result, hasTouch), win);
      return result;
    }
    let smoothed = null;
    let current = 0;
    let lastAngle = null;
    let gotSignal = false;
    onOrientation = (event) => {
      const angle = win.screen?.orientation?.angle ?? win.orientation ?? 0;
      // The sign of the axes changes with the screen angle: old readings no longer apply.
      if (angle !== lastAngle) {
        lastAngle = angle;
        smoothed = null;
      }
      const raw = screenTilt(event.beta, event.gamma, angle);
      if (raw === null) return;
      gotSignal = true;
      smoothed = smooth(smoothed, clamp(raw, TILT_MAX_DEG), TILT_SMOOTHING);
      const dir = tiltToDirection(smoothed, TILT_DEAD_ZONE_DEG);
      if (dir !== current) {
        current = dir;
        setDirection(getGame(), dir);
      }
    };
    win.addEventListener('deviceorientation', onOrientation);
    noSignalTimer = setTimeout(() => {
      if (!gotSignal) {
        stop();
        applyFallback(fallbackFor('unavailable', hasTouch), win);
      }
    }, TILT_NO_SIGNAL_MS);
    return result;
  });
  return { status, stop };
}
function applyFallback({ onScreenArrows, message }, win) {
  if (onScreenArrows) win.document.body.classList.add('tilt-fallback');
  if (message) showMessage(message, win.document);
}
