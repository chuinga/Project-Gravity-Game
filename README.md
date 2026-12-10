![logo_gravity](public/assets/images/game-logo.png)

# GRAVITY

[Play the Game!](https://chuinga.github.io/Project-Gravity-Game/)

## Description

Gravity is a game where players jump over obstacles to gain score and try to catch snacks to gain lives and also score. The game ends when the lives are over or when is reached a score of 100 points.

## MVP

- Biker gains speed by clicking 'right' or 'KeyD' and slows by clicking 'left' or 'KeyA'
- Biker jumps over obstacles by clicking 'up' or 'KeyW'
- Obstacles appear in the screen randomly, if the rider hits them, he loses a life if not he scores 10 points
- Bonus items also appear in the screen randomly, if the rider catch them he gets 5 points
- The type of bonus items can be selected by clicking 'KeyS' for snacks or 'KeyB' for bottles
- Player wins the game if he reaches 100 points
- Player loses the game if he loses all the lives
- Mobile: tilt the phone left/right to move and tap the round button (bottom-right) to jump. Where tilt is denied or unavailable, on-screen arrows appear. Touch UI only shows on touch devices.

## Backlog

- Change physics of character's jump
- Add other sounds

# Technologies Used

- HTML
- CSS
- JavaScript
- DOM Manipulation
- JS Classes

## States

- Start Screen
- Game Screen
- Game Over Screen

## Links

- [Trello Link](https://trello.com/b/CiRNtMSU/mtb-game)
- [Slides Link](https://docs.google.com/presentation/d/1wqe0oGNTVt-6006TZBZAQGr6AGmzgcvcn8o0QqIYHKw/edit#slide=id.g2a3d1be3d81_0_106)
- [Github repository Link](https://github.com/chuinga/Project-Gravity-Game)
- [Deployment Link](https://chuinga.github.io/Project-Gravity-Game/)

## Development

- Requires Node 22+ (see `.nvmrc`).
- `npm install` to install dependencies.
- `npm run dev` starts the Vite dev server.
- `npm run build` writes the static site to `dist/` (relative base, so it works from any path or a CloudFront root).
- `npm run preview` serves the built `dist/` locally.
- `npm run lint`, `npm run format:check` and `npm test` run the quality checks. `npm test` runs the Vitest unit tests only and needs no browser.
- `npm run test:e2e` runs the Playwright smoke test (builds, serves `dist/` on port 4173, starts the game, asserts no page errors). Run `npx playwright install chromium` once before the first run.

### Project layout

```
index.html            Vite entry (loads /src/main.js)
src/main.js           Entry: wires Start/Restart buttons and keyboard
src/config.js         Asset manifests and URL helper
src/game/             Game, Rider, Obstacle, Bonus classes (ES modules)
src/game/logic.js     Pure logic (collision, rider movement, score/lives), unit tested
tests/unit/           Vitest unit tests
tests/e2e/            Playwright smoke test
src/input/            Keyboard, tilt (tilt-math.js is pure), touch buttons, wake lock
src/styles/style.css  Styles
public/assets/        images/ and audio/, copied as-is to dist/assets/
```

## Documentation

- [Architecture](docs/architecture.md): layout, build, hosting and delivery.
- [Infrastructure](docs/infrastructure.md): what Terraform creates, CSP, bootstrap and first apply.
- [Decisions](docs/decisions.md): open points decided, GitHub Pages cutover checklist.
- [Owner manual steps](docs/owner-manual-steps.md): what has to be done by hand in AWS and GitHub.
- Pushes to `main` deploy to AWS through `.github/workflows/deploy.yml` once the owner steps are done. The GitHub Pages link above stays live until the cutover.

## License

- TODO: no license has been chosen yet. Until one is added, all rights are reserved by the author.
