import { BONUS_SIZE, OBJECT_SPAWN_X, OBJECT_SPAWN_Y, OBJECT_SPEED } from '../config.js';

export class Bonus {
  constructor(gameScreen, image) {
    this.gameScreen = gameScreen;
    this.left = OBJECT_SPAWN_X;
    this.top = OBJECT_SPAWN_Y;
    this.height = BONUS_SIZE.height;
    this.width = BONUS_SIZE.width;
    this.element = document.createElement('img');
    this.element.src = image;
    this.element.style.position = 'absolute';
    this.element.style.height = `${this.height}px`;
    this.element.style.width = `${this.width}px`;
    this.element.style.left = `${this.left}px`;
    this.element.style.top = `${this.top}px`;
    this.gameScreen.appendChild(this.element);
  }

  move() {
    this.left -= OBJECT_SPEED;
    this.updatePosition();
  }

  updatePosition() {
    this.element.style.left = `${this.left}px`;
  }
}
