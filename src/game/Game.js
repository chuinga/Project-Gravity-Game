import { Rider } from './Rider.js';
import { Obstacle } from './Obstacle.js';
import { Bonus } from './Bonus.js';
import { SNACK_IMAGES, BOTTLE_IMAGES, SOUNDS } from '../config.js';

export class Game {
    constructor() {
        this.startScreen = document.getElementById('game-intro');
        this.gameScreen = document.getElementById('game-screen');
        this.endScreen = document.getElementById('game-end');
        this.height = 800;
        this.width = 900;
        this.rider = null;
        this.obstacles = [];
        this.bonus = [];
        this.animateId = null;
        this.score = 0;
        this.lives = 3;
        this.isGameOver = false;
        this.finalScore = 0;        
        this.gameMusic = new Audio(SOUNDS.game);
        this.ouchSound = new Audio(SOUNDS.ouch);
        this.yummySound = new Audio(SOUNDS.yummy);
        this.endMusic = new Audio(SOUNDS.end);
        this.gameMusic.volume = 0.2;
        this.ouchSound.volume = 0.3;
        this.yummySound.volume = 0.6;
        this.endMusic.volume = 0.1;
        this.bottle = false;
        this.outcome = 'Win!' ;   
        this.snackDb = SNACK_IMAGES;      
        this.bottleDb = BOTTLE_IMAGES;
    }
    
    // "easter eggs" random image display
    showImage() {
        if(this.bottle) {
            const a = Math.floor(Math.random() * this.bottleDb.length);
            return this.bottleDb[a]; 
        }
        else {
            const a = Math.floor(Math.random() * this.snackDb.length);
            return this.snackDb[a];         
        }            
    } 

    start() {
        this.startScreen.style.display = 'none';
        this.gameScreen.style.display = 'block';
        this.endScreen.style.display = 'none';
        this.endMusic.pause();       
        this.gameMusic.play();
        this.gameScreen.style.height = `${this.height}px`;
        this.gameScreen.style.width = `${this.width}px`;
        this.rider = new Rider(this.gameScreen);
        this.gameLoop();
    }

    gameLoop() {
        this.rider.move();

        if (this.rider.top === 693) {
            this.rider.top = 700;
        }
        
        // obstacles behaviour
        const nextObstacles = []
        this.obstacles.forEach(currentObstacle => {
            currentObstacle.move();        
            if(currentObstacle.left > -100) {
                if(this.rider.didCollide(currentObstacle)) {  
                    currentObstacle.element.remove(); 
                    this.lives -= 1;  
                    this.ouchSound.play();
                    if (this.lives <= 0) {
                        this.isGameOver = true;
                        this.outcome = 'Lose!';
                    }
                }
                else {
                    nextObstacles.push(currentObstacle);
                }                
            }
            else {
                currentObstacle.element.remove();
                this.score += 10;
                if (this.score >= 100) {
                    this.isGameOver = true;  
                    this.outcome = 'Win!';
                }
            }
        })
        // random selection of obstacles    
        this.obstacles = nextObstacles;
        function rndIntvObstacles(min, max) {
            return Math.floor(Math.random() * (max - min)) + min;
        }
        const randomObstacles = rndIntvObstacles(200, 400);
        if (this.animateId % randomObstacles === 2) {
            this.obstacles.push(new Obstacle(this.gameScreen));     
        }

        // bonus items behaviour
        const nextBonus = [];
        this.bonus.forEach(currentBonus => {
            currentBonus.move();          
            if(currentBonus.left > -100) {
                if(this.rider.didCollide(currentBonus)) {
                    currentBonus.element.remove();                    
                    this.yummySound.play();
                    this.lives += 1;
                    this.score += 5; 
                    if (this.score >= 100) {
                        this.isGameOver = true;                   
                        this.outcome = 'Win!';
                    }                                                         
                }
                else {
                    nextBonus.push(currentBonus);
                }                
            }
            else {
                currentBonus.element.remove();
            }
        })
        // random selection of bonus items
        this.bonus = nextBonus;
        function rndIntvBonus(min, max) {
            return Math.floor(Math.random() * (max - min)) + min;
        }
        const randomBonus = rndIntvBonus(500, 1000);
        if (this.animateId % randomBonus === 1) {
            this.bonus.push(new Bonus(this.gameScreen, this.showImage()));
        }

        document.getElementById('score').innerText = this.score;
        document.getElementById('lives').innerText = this.lives;
        document.getElementById('outcome').innerText = this.outcome;

        if (this.isGameOver) {
            this.gameScreen.style.display = 'none';
            this.endScreen.style.display = 'block';
            this.gameMusic.pause();                
            this.endMusic.play();
            this.rider.element.remove();
            document.getElementById('finalScore').innerText = this.score;
        }
        else {
          this.animateId = requestAnimationFrame(() => this.gameLoop());
        }        
    }
}