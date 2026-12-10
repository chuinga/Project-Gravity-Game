const asset = (path) => `${import.meta.env.BASE_URL}assets/${path}`;

export const RIDER_IMAGE = asset('images/biker.png');

export const OBSTACLE_IMAGES = [
  asset('images/rock1.png'),
  asset('images/rock2.png'),
  asset('images/rock3.png'),
  asset('images/rock4.png'),
  asset('images/rock5.png'),
  asset('images/rock6.png'),
];

export const SNACK_IMAGES = [
  asset('images/apple.png'),
  asset('images/avocado.png'),
  asset('images/whey.png'),
];

export const BOTTLE_IMAGES = [
  asset('images/beirao.png'),
  asset('images/barcavelha.png'),
  asset('images/sagres.png'),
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
export const RIDER_SPEED_X = 3;
export const JUMP_SPEED = -7;
export const FALL_SPEED = 3;
export const JUMP_RISE_MS = 500;
