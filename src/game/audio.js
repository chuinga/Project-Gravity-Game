// Audio helpers that never throw or leave an unhandled rejection. Browsers reject play() when
// autoplay is blocked, and when the asset is missing or cannot be decoded.

// Plays the element, swallowing a rejected promise or a synchronous error.
export function safePlay(audio) {
  try {
    const result = audio.play();
    if (result && typeof result.catch === 'function') result.catch(() => {});
  } catch {
    // play() unavailable or threw: the game continues without sound
  }
}

export function createAudio(url, volume, AudioClass = Audio) {
  const audio = new AudioClass(url);
  audio.volume = volume;
  if (typeof audio.addEventListener === 'function') {
    audio.addEventListener('error', () => {}); // missing asset: stay silent
  }
  return audio;
}
