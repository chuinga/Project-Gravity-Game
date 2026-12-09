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
