import { Rider } from './Rider.js';
import { Obstacle } from './Obstacle.js';
import { Bonus } from './Bonus.js';
import { createLoop } from './loop.js';
import { createSpawner } from './spawner.js';
import { createAudio, safePlay } from './audio.js';
import {
  applyObstacleHit,
  applyObstaclePassed,
  applyBonusCaught,
  initialState,
  rectsOverlap,
} from './logic.js';
import {
  SNACK_IMAGES,
  BOTTLE_IMAGES,
  SOUNDS,
  VOLUMES,
  STEP_MS,
  STAGE_WIDTH,
  STAGE_HEIGHT,
  OBJECT_DESPAWN_X,
  SPAWN,
} from '../config.js';

export class Game {
  constructor() {
    this.startScreen = document.getElementById('game-intro');
    this.gameScreen = document.getElementById('game-screen');
    this.endScreen = document.getElementById('game-end');
    this.height = STAGE_HEIGHT;
    this.width = STAGE_WIDTH;
    this.rider = null;
    this.obstacles = [];
    this.bonus = [];
    this.finalScore = 0;
    this.gameMusic = createAudio(SOUNDS.game, VOLUMES.game);
    this.ouchSound = createAudio(SOUNDS.ouch, VOLUMES.ouch);
    this.yummySound = createAudio(SOUNDS.yummy, VOLUMES.yummy);
    this.endMusic = createAudio(SOUNDS.end, VOLUMES.end);
    this.bottle = false;
    this.snackDb = SNACK_IMAGES;
    this.bottleDb = BOTTLE_IMAGES;
    this.obstacleSpawner = createSpawner(SPAWN.obstacle);
    this.bonusSpawner = createSpawner(SPAWN.bonus);
    this.destroyed = false;
    this.loop = createLoop({ step: () => this.step(), render: () => this.render() });
    this.onVisibilityChange = () => {
      if (this.destroyed || this.isGameOver) return;
      if (document.hidden) {
        // Browsers stop animation frames in hidden tabs: pause instead of jumping ahead later.
        this.loop.stop();
        this.gameMusic.pause();
      } else {
        this.loop.start();
        safePlay(this.gameMusic);
      }
    };
    Object.assign(this, initialState());
  }

  // "easter eggs" random image display
  showImage() {
    if (this.bottle) {
      const a = Math.floor(Math.random() * this.bottleDb.length);
      return this.bottleDb[a];
    } else {
      const a = Math.floor(Math.random() * this.snackDb.length);
      return this.snackDb[a];
    }
  }

  // Applies a pure state transition from logic.js to the score/lives bookkeeping.
  update(transition) {
    const { score, lives, isGameOver, outcome } = transition({
      score: this.score,
      lives: this.lives,
      isGameOver: this.isGameOver,
      outcome: this.outcome,
    });
    this.score = score;
    this.lives = lives;
    this.isGameOver = isGameOver;
    this.outcome = outcome;
  }

  start() {
    this.startScreen.style.display = 'none';
    this.gameScreen.style.display = 'block';
    this.endScreen.style.display = 'none';
    this.endMusic.pause();
    safePlay(this.gameMusic);
    this.gameScreen.style.height = `${this.height}px`;
    this.gameScreen.style.width = `${this.width}px`;
    this.rider = new Rider(this.gameScreen);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.loop.start();
  }

  // One fixed update (STEP_MS of game time).
  step() {
    this.rider.move();
    const riderRect = this.rider.element.getBoundingClientRect();
    // obstacles behaviour
    const nextObstacles = [];
    this.obstacles.forEach((currentObstacle) => {
      currentObstacle.move();
      if (currentObstacle.left > OBJECT_DESPAWN_X) {
        if (this.rider.didCollide(currentObstacle, riderRect)) {
          currentObstacle.element.remove();
          this.update(applyObstacleHit);
          safePlay(this.ouchSound);
        } else {
          nextObstacles.push(currentObstacle);
        }
      } else {
        currentObstacle.element.remove();
        this.update(applyObstaclePassed);
      }
    });
    this.obstacles = nextObstacles;
    if (this.obstacleSpawner.update(STEP_MS)) {
      this.obstacles.push(new Obstacle(this.gameScreen));
    }
    // bonus items behaviour
    const nextBonus = [];
    this.bonus.forEach((currentBonus) => {
      currentBonus.move();
      if (currentBonus.left > OBJECT_DESPAWN_X) {
        if (rectsOverlap(riderRect, currentBonus.element.getBoundingClientRect())) {
          currentBonus.element.remove();
          safePlay(this.yummySound);
          this.update(applyBonusCaught);
        } else {
          nextBonus.push(currentBonus);
        }
      } else {
        currentBonus.element.remove();
      }
    });
    this.bonus = nextBonus;
    if (this.bonusSpawner.update(STEP_MS)) {
      this.bonus.push(new Bonus(this.gameScreen, this.showImage()));
    }
    if (this.isGameOver) this.finish();
  }

  // Text updates, once per animation frame.
  render() {
    document.getElementById('score').innerText = this.score;
    document.getElementById('lives').innerText = this.lives;
    document.getElementById('outcome').innerText = this.outcome;
  }

  finish() {
    this.loop.stop();
    this.render();
    this.gameScreen.style.display = 'none';
    document.body.classList.remove('is-playing');
    this.endScreen.style.display = 'block';
    this.gameMusic.pause();
    safePlay(this.endMusic);
    this.rider.element.remove();
    document.getElementById('finalScore').innerText = this.score;
  }

  // Stops everything this game started: loop, listener, sounds and every object on the stage.
  destroy() {
    this.destroyed = true;
    this.loop.stop();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.obstacles.forEach((o) => o.element.remove());
    this.bonus.forEach((b) => b.element.remove());
    this.obstacles = [];
    this.bonus = [];
    if (this.rider) this.rider.element.remove();
    for (const audio of [this.gameMusic, this.ouchSound, this.yummySound, this.endMusic]) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // media not loaded yet
      }
    }
  }
}
