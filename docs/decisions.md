# Decisions

## Content-Security-Policy

Strict, no inline allowances, served by CloudFront. The directives and reasons are in `docs/infrastructure.md`. Revisit when the code adds inline styles, external assets or network calls.

## GitHub Pages is not retired

The current deployment at `https://chuinga.github.io/Project-Gravity-Game/` stays as it is. Nothing in this branch changes the Pages settings, and the README keeps its links until the cutover. The AWS site is deployed and verified first.

### Cutover checklist

1. The first `deploy.yml` run on `main` succeeded and the CloudFront URL (`site_url`) works: game starts, images and audio load, no CSP errors in the browser console.
2. Security headers are present (`curl -sI <site_url>`).
3. The owner agrees the AWS site is the official one.
4. Update the README "Play the Game!" and "Deployment Link" to the CloudFront URL.
5. Disable GitHub Pages in repository settings (Settings, Pages), or leave a notice page pointing to the new URL.
6. Update any external references (slides, Trello, portfolio).

## Custom domain: optional, one subdomain per project

The site can be served at `gravity.mfpmartins.dev` by setting `domain_name`. Decisions:

- One subdomain per project, each with its own distribution and bucket (not paths under one domain).
- DNS stays at Porkbun. Terraform creates no records. The owner adds one `CNAME gravity -> <cloudfront domain>`.
- The existing ISSUED wildcard ACM certificate (`*.mfpmartins.dev`, us-east-1) is reused. No new certificate. Its DNS validation CNAME must stay in Porkbun so ACM can renew it.
- The account's existing GitHub OIDC provider is reused (`create_github_oidc_provider = false`).
- With a custom domain the minimum TLS version is `TLSv1.2_2021`. Without one the default certificate applies.
- Embedding stays blocked (`frame-ancestors 'none'`) until the owner decides otherwise.

## No license chosen

No `LICENSE` file exists, so all rights are reserved by the author. The owner picks one later, after checking the rights to the images and audio.

## Other decisions

- One Terraform environment: `prod`.
- Vite is kept as the build tool.
- Deploys authenticate with GitHub OIDC and a role limited to the `prod` environment. No access keys or secrets are stored.
- Conventional Commits.

## Small screens: scale the fixed stage

The game stage keeps its fixed 900x800 coordinate system (rider, obstacles and bonuses use pixel positions). `src/layout/scale.js` computes `min(1, viewportWidth/900, viewportHeight/840)` and sets it as the `--stage-scale` CSS variable. `#game-screen` is centered in a fixed full-viewport container and scaled with `transform: scale(var(--stage-scale))`. The stage never scales up.

- Gameplay rules, speeds and collision logic are unchanged. Collision uses `getBoundingClientRect()` on both elements, so both rects scale together and overlaps stay identical.
- Rejected: making every dimension config-driven. It touches all gameplay code and risks changing behavior.
- The intro screen uses height-based image sizes on viewports 800px high or less so it fits without scrolling.

## Mobile support: tilt and touch controls

- Code lives in `src/input/`. `tilt-math.js` holds the pure, unit-tested functions (screen-angle mapping, dead zone, smoothing, permission result, fallback choice). `touch.js` wires them to the DOM (tilt listener, jump and arrow buttons, messages). `keyboard.js` and the jump button share one jump controller, so both trigger the same jump as the up key.
- Tilt: the rider moves left or right at the keyboard speed (digital, not proportional) so gameplay is unchanged. Portrait uses `gamma`, landscape uses `beta` (sign flipped for the other landscape), using `screen.orientation.angle`.
- Sensitivity constants are in `src/config.js`: dead zone 8 degrees, smoothing factor 0.2 (exponential, per event), readings clamped to 45 degrees, 1500 ms without a usable event means "sensor unavailable". Chosen as a reasonable starting point for a phone held in the hand; they have not been tuned on a real device. Change them in one place.
- iOS permission: `DeviceOrientationEvent.requestPermission()` is called synchronously in the Start button click handler. If it is denied or no sensor event arrives, the game shows a short message and on-screen left/right arrow buttons. Keyboard keeps working everywhere.
- Touch UI (jump button, arrows, touch instructions) shows only under `@media (pointer: coarse)` and, for the buttons, only while playing. Desktop is unchanged.
- Jump button: 72px round, 60% opacity, bottom-right, offset by `env(safe-area-inset-*)`. `touch-action: none`, pointer events tracked per pointer id (multi-touch safe), no 300ms delay or double-tap zoom. The viewport meta disables user scaling.
- Scroll, pull-to-refresh and pinch are blocked while playing (`body.is-playing`: fixed, `overscroll-behavior: none`, `touch-action: none`, non-passive `touchmove` preventDefault). The class is removed on game over so the Restart screen behaves normally.
- Wake Lock (`src/input/wakelock.js`) is requested on Start and re-requested when the tab becomes visible again. It does nothing where unsupported.
- Auto-pause on orientation change: no. The game has no pause feature, and adding one changes gameplay. On rotation the stage rescales (`scale.js`) and tilt re-reads the new screen angle, so play continues. Revisit if rotating mid-run feels unfair.

- Not tested without a real device (Phase 2 limits): the iOS `requestPermission()` is stubbed in Playwright, so the real Safari prompt and gesture rule are unexercised. Only Chromium runs (Pixel 7 profile); WebKit/Safari and Firefox are not run. Sensor axis signs per rotation follow the W3C definition and are checked only with fixed signs for angles 90 and 270 against synthetic events, not on hardware. Wake Lock, pull-to-refresh suppression, safe-area insets, real finger touch and tilt feel (dead zone 8 degrees, smoothing 0.2) are untested. Known minor points: no hysteresis at the dead-zone edge, Wake Lock is not released on the game-over screen, and `user-scalable=no` limits user zoom (WCAG 1.4.4) as requested.

## Gameplay fixes: fixed timestep, speeds, spawner, restart

Measured before and after with `scripts/measure-gameplay.mjs` (headless, seeded). Results at 60, 120 and 144 Hz: rider 360 px/s holding right, jump apex 562, airtime 53 steps (883 ms), objects 180 px/s, mean obstacle spawn 4.75 s before and 4.80 s after, bonus 12.21 s before and 12.00 s after.

- **Fixed timestep, 60 updates/s** (`STEP_MS` in `src/config.js`, loop in `src/game/loop.js`). Game logic runs a whole number of steps per animation frame from a time accumulator, so speed is the same on 60, 120 and 144 Hz screens. Text updates run once per frame. A frame longer than `MAX_FRAME_MS` (250 ms) counts as 250 ms, so a stall cannot cause a burst of steps. 60 matches the original feel on the screens the game was tuned on. Positions are written to the DOM in each step, because collision reads `getBoundingClientRect()`.
- **Rider speed constants are the effective values.** The old `moveRider` added the direction twice per axis each frame, so the old config values 3 / -7 / 3 moved the rider 6 / -14 / 6 px per frame. Each direction is now applied once and the constants are `RIDER_SPEED_X = 6`, `JUMP_SPEED = -14`, `FALL_SPEED = 6`, so the game feels the same at 60 Hz. Objects were never doubled (`OBJECT_SPEED = 3`). Small intended differences: the first jump frame moves 14 px instead of 7; the rider stands on 700 from the start (it sat on 690 until the first jump, and the `top === 693` workaround is gone); at the walls the rider stays on the limit instead of drifting 3 px past it.
- **Deterministic spawner** (`src/game/spawner.js`). Each kind draws a random interval in a range from `SPAWN` in the config and counts it down with the fixed step. The old `animateId % random` rule depended on the animation frame handle and re-rolled every frame. Ranges: obstacles 3.2 to 6.4 s (mean 4.8 s), bonuses 8 to 16 s (mean 12 s), matching the measured original means within 2 %. The RNG is injectable for tests.
- **Restart resets state instead of reloading.** `Game.destroy()` stops the loop, removes its `visibilitychange` listener, empties the stage and resets the four sounds. The Restart button destroys the game, stops the tilt session and wake lock, and returns to the intro screen (as the reload did), where Start begins a new game. Nothing else in the page is rebuilt.
- **Jump rise is step-driven, no `setTimeout`.** The rider counts `jumpSteps` (`JUMP_RISE_MS / STEP_MS` = 30) down inside the step, so no timer can fire after a game over or restart.
- **Pause when the tab is hidden: yes.** Browsers stop animation frames in hidden tabs. The game stops the loop and the music when hidden and restarts them when visible again, with no catch-up of the hidden time.
- **Audio guard** (`src/game/audio.js`). `safePlay()` swallows a rejected `play()` (autoplay blocked, missing or undecodable file) and synchronous errors. A missing asset only means silence.
- Collision still uses `getBoundingClientRect()` for the rider and each object (needed because the stage is CSS-scaled). The rider rect is read once per step.
- Tilt: `window.__tiltStatus` was removed from production code. `startTilt` returns `{ status, stop }`, only one session is active, and smoothing is reset when the screen rotates (the axis signs change). Restart stops the session.

## Asset compression

Sizes per file are in `docs/assets-and-rights.md`. Result: 26.7 MB of assets became 7.3 MB; `dist` went from 28.1 MB to 7.8 MB.

- **Display sizes.** Sprites use the stretched size the game forces on the `<img>` (`OBSTACLE_SIZE` 88x60, `BONUS_SIZE` 56x60, `RIDER_SIZE` 120x128) at 2x for retina. The stage never scales above 1, so 2x is the most any screen can show. Page images use their CSS max width at 2x (mtb-logo 290 px, arrow keys 100 px). The grass strip (23117 px wide) is 912x65 CSS px with `background-size: cover`, so 1824x130. game-logo (517 px source, max 600) and game-end (99% of the page width) keep their source size. No image is enlarged.
- **WebP only, no PNG fallback.** Lossy quality 95 for sprites and 90 for other images, lossless alpha. Measured PSNR against the originals resized with Lanczos: 31 to 45 dB. Screenshot comparison before/after at 1440x900 and 390x844 shows the same layout (45 dB on the intro screens).
- **Background: video, not animated WebP.** The GIF is 384x216, 384 frames at 20 fps, upscaled about 3.9x by the browser. A looping muted `<video>` (VP9 WebM, MP4 H.264 fallback) matches it frame for frame (SSIM 0.992 WebM, 0.998 MP4) at 0.5 MB instead of 5 MB. It is a `<video class="stage-background">` with `object-fit: cover; object-position: 0 0`, which equals the old `background-size: cover` at the default position. The files sit in `assets/images/` so they get the 1-day cache behaviour; a new `assets/video/` path would fall under the 1-year immutable `assets/*` rule even though the names have no hash. No Terraform change was needed (`media-src 'self'` already covers video). A user with autoplay of muted video disabled sees a still first frame or the black stage.
- **Audio: MP3 mono 64 kbps, no Opus.** The game creates `new Audio(url)` with one URL, and Safari support for Opus is recent, so a second format needs source selection code and was skipped. Music was 48 kHz stereo at about 136 kbps; the three tracks are now 1.7 to 1.9 MB each. Mono halves the data; the tracks are background music at volume 0.1 to 0.2. `intro.mp3` is not used by the code but is compressed like the others (asset replacement is a separate stream).
- **Originals** live in `assets-src/` as renames of the old files, so git stores no second copy (repository size is unchanged). Unused files (`left-key`, `right-key`, `up-key`, `intro.mp3`) were converted, not deleted.
