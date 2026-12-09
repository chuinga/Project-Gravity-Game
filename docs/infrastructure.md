# Infrastructure

Terraform lives in `infra/`. There is one environment, `prod`. See also `infra/README.md` and `infra/bootstrap/README.md`.

## What Terraform creates (`infra/terraform`)

- S3 bucket for the site: all public access blocked, `BucketOwnerEnforced`, versioning, SSE-S3, lifecycle rule (noncurrent versions expire after 30 days), bucket policy that allows `s3:GetObject` only to CloudFront for this distribution and denies non-TLS access.
- CloudFront distribution on the default `*.cloudfront.net` domain, with an Origin Access Control, three cache policies (short, immutable, static media) and a response headers policy.
- IAM OIDC provider for GitHub (optional, `create_github_oidc_provider`) and the deploy role `<project_name>-github-deploy`. Its trust policy requires `aud = sts.amazonaws.com` and `sub = repo:<owner>/<repo>:environment:prod`. Its permissions are `s3:ListBucket`/`GetBucketLocation` on the bucket, `s3:PutObject`/`GetObject`/`DeleteObject` on its objects and `cloudfront:CreateInvalidation`/`GetInvalidation` on this distribution.

`infra/bootstrap` creates only the remote state bucket (versioned, encrypted, private, `prevent_destroy`). State locking uses S3 native lock files (`use_lockfile`), so no DynamoDB table exists.

## Content-Security-Policy decisions

The policy is set by CloudFront and derived from what the code does:

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
media-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none';
base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- No `'unsafe-inline'` or `'unsafe-eval'`: `index.html` has one module script and one stylesheet, both same-origin, and no inline `<script>`, `<style>` or `style=""` attributes. JavaScript sets styles through the CSSOM (`element.style.x = ...`), which `style-src` does not block.
- `img-src` allows `data:` because Vite may inline small images.
- `media-src 'self'` covers the same-origin MP3 files loaded by `new Audio()`.
- `connect-src 'self'` and `font-src 'self'`: the game makes no requests and uses no web fonts.
- `frame-ancestors 'none'` and `X-Frame-Options: DENY`: the game must not be embedded.
- If you add a CDN, analytics, web fonts or inline styles, update `local.csp` in `infra/terraform/main.tf` and apply.
- Limitation: the default CloudFront certificate cannot enforce a TLS 1.2 minimum. That needs a custom domain and ACM certificate, which are out of scope for now.

## Bootstrap state (once, by the owner)

```sh
cd infra/bootstrap
terraform init
terraform apply          # creates <project_name>-tfstate-<account id>
terraform output state_bucket_name
```

Keep `infra/bootstrap/terraform.tfstate` (git-ignored). Details are in `infra/bootstrap/README.md`.

## First apply, by hand

Use your own AWS credentials. CI never applies Terraform.

```sh
cd infra/terraform
cp backend.hcl.example backend.hcl            # set bucket (from bootstrap) and region
cp terraform.tfvars.example terraform.tfvars  # set github_owner and github_repo
terraform init -backend-config=backend.hcl
terraform plan
terraform apply
```

If the AWS account already has a GitHub OIDC provider, set `create_github_oidc_provider = false` and `github_oidc_provider_arn` in `terraform.tfvars`, because an account can have only one provider per URL.

## Outputs to copy into repository variables

Set these under GitHub, Settings, Secrets and variables, Actions, Variables. Use repository variables, or variables on the `prod` environment.

| Terraform output             | Repository variable          |
| ---------------------------- | ---------------------------- |
| `deploy_role_arn`            | `AWS_ROLE_ARN`               |
| `aws_region`                 | `AWS_REGION`                 |
| `site_bucket_name`           | `S3_BUCKET`                  |
| `cloudfront_distribution_id` | `CLOUDFRONT_DISTRIBUTION_ID` |

`site_url` is the address of the game.
