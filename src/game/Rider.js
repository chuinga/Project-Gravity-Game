import { RIDER_IMAGE } from '../config.js';
import { moveRider, rectsOverlap } from './logic.js';

export class Rider {
  constructor(gameScreen) {
    this.gameScreen = gameScreen;
    this.left = 30;
    this.top = 700;
    this.height = 128;
    this.width = 120;
    this.directionX = 0;
    this.directionY = 0;

    this.element = document.createElement('img');
    this.element.src = RIDER_IMAGE;
    this.element.style.position = 'absolute';

    this.element.style.height = `${this.height}px`;
    this.element.style.width = `${this.width}px`;

    this.element.style.left = `${this.left}px`;
    this.element.style.top = `${this.top}px`;

    this.gameScreen.appendChild(this.element);
    this.rotated = document.getElementById(this.element);
  }

  move() {
    const { left, top } = moveRider(this);
    this.left = left;
    this.top = top;
    this.updatePosition();
  }

  updatePosition() {
    this.element.style.left = `${this.left}px`;
    this.element.style.top = `${this.top}px`;
  }

  didCollide(bonus) {
    const riderRect = this.element.getBoundingClientRect();
    const bonusRect = bonus.element.getBoundingClientRect();

    return rectsOverlap(riderRect, bonusRect);
  }
}
