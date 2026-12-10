import {
  OBSTACLE_IMAGES,
  OBSTACLE_SIZE,
  OBJECT_SPAWN_X,
  OBJECT_SPAWN_Y,
  OBJECT_SPEED,
} from '../config.js';

export class Obstacle {
  constructor(gameScreen) {
    this.gameScreen = gameScreen;
    this.left = OBJECT_SPAWN_X;
    this.top = OBJECT_SPAWN_Y;
    this.height = OBSTACLE_SIZE.height;
    this.width = OBSTACLE_SIZE.width;
    // obstacles random image display
    const imageDb = OBSTACLE_IMAGES;
    function showImage() {
      let a = Math.floor(Math.random() * imageDb.length);
      return imageDb[a];
    }
    this.element = document.createElement('img');
    this.element.src = showImage();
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
