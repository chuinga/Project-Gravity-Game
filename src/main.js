import { Game } from './game/Game.js';
import { setupKeyboard } from './input/keyboard.js';
import { createJump, bindHoldButton, setDirection, startTilt } from './input/touch.js';
import { keepScreenAwake } from './input/wakelock.js';
import { setupStageScale } from './layout/scale.js';
window.addEventListener('load', () => {
  setupStageScale();
  const startButton = document.getElementById('start-button');
  const restartButton = document.getElementById('restart-button');
  let game;
  const getGame = () => game;
  const jump = createJump(getGame);
  function startGame() {
    game = new Game();
    game.start();
  }
  startButton.addEventListener('click', function () {
    // Permission request must be made inside this user gesture (iOS).
    const tilt = startTilt(getGame);
    startGame();
    keepScreenAwake();
    document.body.classList.add('is-playing');
    window.__tiltStatus = tilt;
  });
  restartButton.addEventListener('click', function () {
    location.reload();
  });
  setupKeyboard(getGame, jump);
  // Touch UI (only visible on coarse-pointer devices, see style.css)
  bindHoldButton(document.getElementById('jump-button'), {
    onPress: jump.press,
    onRelease: jump.release,
  });
  for (const [id, dir] of [
    ['left-button', -1],
    ['right-button', 1],
  ]) {
    bindHoldButton(document.getElementById(id), {
      onPress: () => setDirection(game, dir),
      onRelease: () => setDirection(game, 0),
    });
  }
  // Block scroll / pull-to-refresh / pinch while playing.
  document.addEventListener(
    'touchmove',
    (event) => {
      if (document.body.classList.contains('is-playing')) event.preventDefault();
    },
    { passive: false },
  );
});
