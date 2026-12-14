# Architecture

## Layout

```
index.html            Vite entry (loads /src/main.js)
src/main.js           Wires Start/Restart buttons and keyboard
src/config.js         Asset manifests and URL helper
src/game/             Game, Rider, Obstacle, Bonus classes (ES modules)
src/game/logic.js     Pure logic (collision, movement, score/lives), unit tested
src/game/loop.js      Fixed-timestep loop (60 updates/s, render per frame)
src/game/spawner.js   Time-based random spawner (injectable RNG)
src/game/audio.js     safePlay/createAudio (no unhandled play() rejections)
scripts/              measure-gameplay.mjs: headless speed and spawn-rate measurements
src/input/keyboard.js Keyboard controls
src/styles/style.css  Styles
public/assets/        compressed images/ (WebP, WebM/MP4) and audio/ (MP3), copied as-is to dist/assets/
assets-src/           originals; scripts/compress-assets.mjs writes public/assets from them (not run in CI)
tests/unit/           Vitest unit tests
tests/e2e/            Playwright smoke test
infra/bootstrap/      Terraform root for the remote state bucket (run once, by hand)
infra/terraform/      Terraform root for the site (S3, CloudFront, OIDC deploy role)
.github/workflows/    ci.yml (checks on PRs and main), deploy.yml (CD on main)
```

The game is a static site with no backend. It makes no network calls.

## Build

`npm run build` runs Vite and writes `dist/`:

- `dist/index.html`
- `dist/assets/index-<hash>.js` and `index-<hash>.css` (content-hashed bundles)
- `dist/assets/images/*` and `dist/assets/audio/*` (copied from `public/`, not hashed)

`base` is `./`, so the build works from any path. Node version comes from `.nvmrc`.

## Hosting

```
Browser
  |  HTTPS only (HTTP redirects to HTTPS)
  v
CloudFront distribution (default *.cloudfront.net domain)
  |  response headers policy: HSTS, CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy
  |  cache behaviours: default (index.html) 60 s | assets/images, assets/audio 1 day | assets/* 1 year
  |  Origin Access Control (SigV4)
  v
Private S3 bucket (no public access, versioned, SSE-S3, TLS-only)
  ^
  |  aws s3 sync + cache invalidation
GitHub Actions deploy.yml  --OIDC-->  IAM role (trust: repo + environment "prod")
```

## Delivery

- `ci.yml` runs lint, format check, tests, build, dependency audit, secret scan and Terraform checks on pull requests and pushes to `main`.
- `deploy.yml` runs on push to `main` (or manually), in the GitHub environment `prod`. It re-runs lint, test and build, assumes the AWS role through OIDC (no stored keys), uploads in this order and then invalidates CloudFront:
  1. `assets/*` bundles with `public,max-age=31536000,immutable`
  2. images and audio with `public,max-age=86400`
  3. any other root files with `no-cache`
  4. `index.html` last, with `no-cache`
  5. invalidation of `/` and `/index.html`
- Deploys are serialised (`concurrency` group `deploy-prod`, no cancel), so an upload in progress is never interrupted.
- Repository variables used: `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`. There are no secrets.
