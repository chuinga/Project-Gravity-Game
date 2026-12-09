export function setupKeyboard(getGame) {
  let isJumping = false;
  // rider controls
  document.addEventListener('keydown', (event) => {
    const game = getGame();
    if (!game) return;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') {
      if (!isJumping) {
        setTimeout(() => {
          game.rider.directionY = 3;
        }, 500);
        game.rider.directionY = -7;
        isJumping = true;
      }
    }
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      game.rider.directionX = -3;
      game.rider.element.style.transform = 'rotate(350deg)';
    }
    if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      game.rider.directionX = 3;
      game.rider.element.style.transform = 'rotate(5deg)';
    }
  });
  document.addEventListener('keyup', (event) => {
    const game = getGame();
    if (!game) return;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') {
      game.rider.directionY = 3;
      isJumping = false;
    }
    if (
      event.code === 'ArrowLeft' ||
      event.code === 'KeyA' ||
      event.code === 'ArrowRight' ||
      event.code === 'KeyD'
    ) {
      game.rider.directionX = 0;
      game.rider.element.style.transform = 'rotate(360deg)';
    }
  });
  // "easter eggs" controls
  document.addEventListener('keydown', (event) => {
    const game = getGame();
    if (!game) return;
    if (event.code === 'KeyB') {
      game.bottle = true;
    }
    if (event.code === 'KeyS') {
      game.bottle = false;
    }
  });
}
