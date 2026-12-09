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
