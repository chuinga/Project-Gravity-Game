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

## No custom domain

The site uses the default `*.cloudfront.net` domain. A custom domain (Route 53 or other DNS, ACM certificate in us-east-1) is deferred. It would also allow a TLS 1.2 minimum.

## No license chosen

No `LICENSE` file exists, so all rights are reserved by the author. The owner picks one later, after checking the rights to the images and audio.

## Other decisions

- One Terraform environment: `prod`.
- Vite is kept as the build tool.
- Deploys authenticate with GitHub OIDC and a role limited to the `prod` environment. No access keys or secrets are stored.
- Conventional Commits.
