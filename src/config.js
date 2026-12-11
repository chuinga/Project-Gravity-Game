const asset = (path) => `${import.meta.env.BASE_URL}assets/${path}`;

export const RIDER_IMAGE = asset('images/biker.webp');

export const OBSTACLE_IMAGES = [
  asset('images/rock1.webp'),
  asset('images/rock2.webp'),
  asset('images/rock3.webp'),
  asset('images/rock4.webp'),
  asset('images/rock5.webp'),
  asset('images/rock6.webp'),
];

export const SNACK_IMAGES = [
  asset('images/apple.webp'),
  asset('images/avocado.webp'),
  asset('images/whey.webp'),
];

export const BOTTLE_IMAGES = [
  asset('images/beirao.webp'),
  asset('images/barcavelha.webp'),
  asset('images/sagres.webp'),
];

export const SOUNDS = {
  game: asset('audio/game.mp3'),
  ouch: asset('audio/ouch.mp3'),
  yummy: asset('audio/yummy.mp3'),
  end: asset('audio/end.mp3'),
};

// Mobile tilt controls (degrees). See docs/decisions.md.
export const TILT_DEAD_ZONE_DEG = 8; // tilt inside +/- this value is ignored (no jitter)
export const TILT_SMOOTHING = 0.2; // exponential smoothing factor per event, 0 < a <= 1 (lower = smoother)
export const TILT_MAX_DEG = 45; // readings are clamped to +/- this value
export const TILT_NO_SIGNAL_MS = 1500; // no usable sensor event within this time = sensor unavailable

// Fixed timestep: the game logic advances in steps of STEP_MS whatever the screen refresh rate.
export const STEP_MS = 1000 / 60; // 60 updates per second
export const MAX_FRAME_MS = 250; // longest frame time the loop accounts for (no catch-up spiral)

// Stage (CSS pixels, scaled to fit the screen by layout/scale.js).
export const STAGE_WIDTH = 900;
export const STAGE_HEIGHT = 800;

// Rider. Speeds are px per step. They are the effective values of the original game, which
// applied the old 3 / -7 / 3 twice per frame (see docs/decisions.md).
export const RIDER_SPEED_X = 6;
export const JUMP_SPEED = -14;
export const FALL_SPEED = 6;
export const JUMP_RISE_MS = 500;
export const JUMP_RISE_STEPS = Math.round(JUMP_RISE_MS / STEP_MS); // 30
export const RIDER_START = { left: 30, top: 700 };
export const RIDER_SIZE = { width: 120, height: 128 };
export const GROUND_TOP = 700; // rider top when standing
export const RIDER_MIN_LEFT = 30;
export const RIDER_MAX_RIGHT = 870;
export const RIDER_MIN_TOP = 562; // jump apex limit

// Obstacles and bonuses.
export const OBJECT_SPEED = 3; // px per step
export const OBJECT_SPAWN_X = 1200;
export const OBJECT_SPAWN_Y = 758;
export const OBJECT_DESPAWN_X = -100;
export const OBSTACLE_SIZE = { width: 88, height: 60 };
export const BONUS_SIZE = { width: 56, height: 60 };
// Random spawn interval range per kind. Mean 4.8 s and 12 s, like the measured original (4.75 s, 12.2 s).
export const SPAWN = {
  obstacle: { minMs: 3200, maxMs: 6400 },
  bonus: { minMs: 8000, maxMs: 16000 },
};
export const START_LIVES = 3;
export const VOLUMES = { game: 0.2, ouch: 0.3, yummy: 0.6, end: 0.1 };
