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
