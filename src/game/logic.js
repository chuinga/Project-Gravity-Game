// Pure game logic, free of DOM access so it can be unit tested.
import {
  FALL_SPEED,
  GROUND_TOP,
  RIDER_MAX_RIGHT,
  RIDER_MIN_LEFT,
  RIDER_MIN_TOP,
  START_LIVES,
} from '../config.js';

export const WIN_SCORE = 100;

// Strict overlap of two rects with left/right/top/bottom (touching edges do not count).
export function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

const clampRange = (value, min, max) => Math.max(min, Math.min(max, value));

// Returns the next { left, top } for the rider after one step. Each direction is applied once.
export function moveRider({ left, top, directionX, directionY, width }) {
  return {
    left: clampRange(left + directionX, RIDER_MIN_LEFT, RIDER_MAX_RIGHT - width),
    top: clampRange(top + directionY, RIDER_MIN_TOP, GROUND_TOP),
  };
}

// One full rider step: move, then count down the jump rise. When the rise ends the rider falls.
// `jumpSteps` replaces the old setTimeout, so no timer can outlive a game.
export function stepRiderState(rider) {
  const { left, top } = moveRider(rider);
  let { directionY, jumpSteps } = rider;
  if (jumpSteps > 0) {
    jumpSteps -= 1;
    if (jumpSteps === 0) directionY = FALL_SPEED;
  }
  return { ...rider, left, top, directionY, jumpSteps };
}

// Score/lives state at the start of every game.
export function initialState() {
  return { score: 0, lives: START_LIVES, isGameOver: false, outcome: 'Win!' };
}
// Obstacle collided with the rider: lose a life, lose the game at 0 lives.
export function applyObstacleHit(state) {
  const lives = state.lives - 1;
  if (lives <= 0) {
    return { ...state, lives, isGameOver: true, outcome: 'Lose!' };
  }
  return { ...state, lives };
}

// Obstacle left the screen without a hit: +10 score, win at the target score.
export function applyObstaclePassed(state) {
  const score = state.score + 10;
  if (score >= WIN_SCORE) {
    return { ...state, score, isGameOver: true, outcome: 'Win!' };
  }
  return { ...state, score };
}

// Bonus caught: +1 life, +5 score, win at the target score.
export function applyBonusCaught(state) {
  const score = state.score + 5;
  const lives = state.lives + 1;
  if (score >= WIN_SCORE) {
    return { ...state, score, lives, isGameOver: true, outcome: 'Win!' };
  }
  return { ...state, score, lives };
}
