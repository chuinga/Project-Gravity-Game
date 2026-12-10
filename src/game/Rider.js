import { RIDER_IMAGE, RIDER_START, RIDER_SIZE } from '../config.js';
import { stepRiderState, rectsOverlap } from './logic.js';

export class Rider {
  constructor(gameScreen) {
    this.gameScreen = gameScreen;
    this.left = RIDER_START.left;
    this.top = RIDER_START.top;
    this.height = RIDER_SIZE.height;
    this.width = RIDER_SIZE.width;
    this.directionX = 0;
    this.directionY = 0;
    this.jumpSteps = 0; // steps left in the jump rise, counted by move()
    this.element = document.createElement('img');
    this.element.src = RIDER_IMAGE;
    this.element.style.position = 'absolute';
    this.element.style.height = `${this.height}px`;
    this.element.style.width = `${this.width}px`;
    this.element.style.left = `${this.left}px`;
    this.element.style.top = `${this.top}px`;
    this.gameScreen.appendChild(this.element);
  }

  // One fixed step.
  move() {
    const { left, top, directionY, jumpSteps } = stepRiderState(this);
    this.left = left;
    this.top = top;
    this.directionY = directionY;
    this.jumpSteps = jumpSteps;
    this.updatePosition();
  }

  updatePosition() {
    this.element.style.left = `${this.left}px`;
    this.element.style.top = `${this.top}px`;
  }

  didCollide(bonus, riderRect = this.element.getBoundingClientRect()) {
    return rectsOverlap(riderRect, bonus.element.getBoundingClientRect());
  }
}
