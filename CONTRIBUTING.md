# Contributing

This repository is owned and maintained by [@chuinga](https://github.com/chuinga). Changes land through pull requests.

## Setup

Requirements: Node.js 22 (see `.nvmrc`; `nvm use` picks it up) and npm.

```sh
npm ci
npm run dev
```

`npm ci` also installs the Git pre-commit hook (see below).

## Scripts

| Script                 | Purpose                                                              |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run dev`          | Vite dev server                                                      |
| `npm run build`        | Production build into `dist/`                                        |
| `npm run preview`      | Serve the built `dist/` locally                                      |
| `npm run lint`         | ESLint                                                               |
| `npm run format`       | Prettier, write changes                                              |
| `npm run format:check` | Prettier, check only                                                 |
| `npm test`             | Vitest unit tests                                                    |
| `npm run test:e2e`     | Playwright smoke test (needs `npx playwright install chromium` once) |

CI runs lint, format check, tests, build, a secret scan (gitleaks), `npm audit`, and Terraform checks (`fmt`, `validate`, `tflint`) once `infra/terraform` has `.tf` files.

## Pre-commit hook

[husky](https://typicode.github.io/husky/) runs [lint-staged](https://github.com/lint-staged/lint-staged) on staged files (ESLint and Prettier; config in `.lintstagedrc.json`). It is chosen over `pre-commit` because it installs through `npm ci` with no extra tool such as Python. Bypassing it with `--no-verify` is discouraged; CI runs the same checks.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, for example `fix(rider): clamp movement once per frame`. Common types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `style`.

## Branch flow

1. Branch from `main`: `feat/short-name`, `fix/short-name`, `chore/short-name`.
2. Commit in small steps.
3. Open a pull request into `main` using the template. CI must pass.
4. The owner reviews (see `.github/CODEOWNERS`) and merges.

## License

TODO: no LICENSE file exists yet. The owner needs to choose a license before the project accepts outside contributions.
