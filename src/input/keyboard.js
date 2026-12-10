import { setDirection, createJump } from './touch.js';

export function setupKeyboard(getGame, jump = createJump(getGame)) {
  document.addEventListener('keydown', (event) => {
    if (!getGame()) return;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') jump.press();
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') setDirection(getGame(), -1);
    if (event.code === 'ArrowRight' || event.code === 'KeyD') setDirection(getGame(), 1);
  });
  document.addEventListener('keyup', (event) => {
    if (!getGame()) return;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') jump.release();
    if (
      event.code === 'ArrowLeft' ||
      event.code === 'KeyA' ||
      event.code === 'ArrowRight' ||
      event.code === 'KeyD'
    ) {
      setDirection(getGame(), 0);
    }
  });
  // "easter eggs" controls
  document.addEventListener('keydown', (event) => {
    const game = getGame();
    if (!game) return;
    if (event.code === 'KeyB') game.bottle = true;
    if (event.code === 'KeyS') game.bottle = false;
  });
}
