import {
  RIDER_SPEED_X,
  JUMP_SPEED,
  FALL_SPEED,
  JUMP_RISE_MS,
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
export function createJump(getGame) {
  let isJumping = false;
  return {
    press() {
      const game = getGame();
      if (!game || !game.rider || isJumping) return;
      const rider = game.rider;
      setTimeout(() => {
        rider.directionY = FALL_SPEED;
      }, JUMP_RISE_MS);
      rider.directionY = JUMP_SPEED;
      isJumping = true;
    },
    release() {
      const game = getGame();
      if (!game || !game.rider) return;
      game.rider.directionY = FALL_SPEED;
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

// Call from the Start button click handler. Requests permission synchronously inside the gesture.
export function startTilt(getGame, win = window) {
  const hasTouch = isTouchDevice(win);
  if (!hasTouch && !('ontouchstart' in win)) return Promise.resolve('unavailable');
  const permission = requestTiltPermission(win.DeviceOrientationEvent);
  return permission.then((status) => {
    if (status !== 'granted') {
      applyFallback(fallbackFor(status, hasTouch), win);
      return status;
    }
    let smoothed = null;
    let current = 0;
    let gotSignal = false;
    const onOrientation = (event) => {
      const angle = win.screen?.orientation?.angle ?? win.orientation ?? 0;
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
    setTimeout(() => {
      if (!gotSignal) {
        win.removeEventListener('deviceorientation', onOrientation);
        applyFallback(fallbackFor('unavailable', hasTouch), win);
      }
    }, TILT_NO_SIGNAL_MS);
    return status;
  });
}

function applyFallback({ onScreenArrows, message }, win) {
  if (onScreenArrows) win.document.body.classList.add('tilt-fallback');
  if (message) showMessage(message, win.document);
}
