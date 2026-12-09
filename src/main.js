import { Game } from './game/Game.js';
import { setupKeyboard } from './input/keyboard.js';

window.addEventListener('load', () => {
  const startButton = document.getElementById('start-button');
  const restartButton = document.getElementById('restart-button');
  let game;
  function startGame() {
    game = new Game();
    game.start();
  }
  startButton.addEventListener('click', function () {
    startGame();
  });
  restartButton.addEventListener('click', function () {
    location.reload();
  });
  setupKeyboard(() => game);
});
