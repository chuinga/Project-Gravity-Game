import { Game } from './game/Game.js';
import { setupKeyboard } from './input/keyboard.js';
import { createJump, bindHoldButton, setDirection, startTilt } from './input/touch.js';
import { keepScreenAwake } from './input/wakelock.js';
import { setupStageScale } from './layout/scale.js';
import { START_LIVES } from './config.js';
window.addEventListener('load', () => {
  setupStageScale();
  const startButton = document.getElementById('start-button');
  const restartButton = document.getElementById('restart-button');
  let game = null;
  let tilt = null;
  let releaseWakeLock = () => {};
  const getGame = () => game;
  const jump = createJump(getGame);

  function startGame() {
    game = new Game();
    game.start();
  }

  startButton.addEventListener('click', function () {
    // Permission request must be made inside this user gesture (iOS).
    tilt = startTilt(getGame);
    jump.reset();
    startGame();
    releaseWakeLock();
    releaseWakeLock = keepScreenAwake();
    document.body.classList.add('is-playing');
  });

  // Restart resets the game in place (no page reload) and returns to the intro screen.
  restartButton.addEventListener('click', function () {
    if (tilt) tilt.stop();
    tilt = null;
    releaseWakeLock();
    releaseWakeLock = () => {};
    if (game) game.destroy();
    game = null;
    jump.reset();
    document.body.classList.remove('is-playing', 'tilt-fallback');
    document.getElementById('game-end').style.display = '';
    document.getElementById('game-screen').style.display = '';
    document.getElementById('game-intro').style.display = '';
    document.getElementById('score').innerText = '0';
    document.getElementById('lives').innerText = String(START_LIVES);
    document.getElementById('outcome').innerText = 'Win!';
    document.getElementById('finalScore').innerText = '0';
    document.getElementById('input-message').hidden = true;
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
