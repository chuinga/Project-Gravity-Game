// Pure game logic, free of DOM access so it can be unit tested.
// These functions mirror the existing behavior exactly, quirks included.

export const WIN_SCORE = 100;

// Strict overlap of two rects with left/right/top/bottom (touching edges do not count).
export function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

// Returns the next { left, top } for the rider. directionX is applied once per
// axis check, so it can be added twice per frame, as in the original code.
export function moveRider({ left, top, directionX, directionY, width, height }) {
  if (left >= 30) {
    left += directionX;
  } else {
    left = 30;
  }
  if (left <= 870 - width) {
    left += directionX;
  } else {
    left = 870 - width;
  }
  if (top <= 690) {
    top += directionY;
  } else {
    top = 690;
  }
  if (top >= 690 - height) {
    top += directionY;
  } else {
    top = 690 - height;
  }
  return { left, top };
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
