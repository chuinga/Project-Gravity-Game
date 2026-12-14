# Infrastructure

Static hosting for the game: private S3 bucket, CloudFront (Origin Access Control)
on the default `*.cloudfront.net` domain, GitHub OIDC deploy role. One `prod`
environment. Terraform >= 1.10, AWS provider ~> 6.0.

- `bootstrap/`: one-time creation of the remote state bucket (local state). See its README.
- `terraform/`: the site stack.

## Setup (owner)

1. Run the bootstrap (`bootstrap/README.md`).
2. `cd terraform && cp backend.hcl.example backend.hcl && cp terraform.tfvars.example terraform.tfvars`, edit both.
3. `terraform init -backend-config=backend.hcl`, then `terraform plan` / `apply` with your own credentials.
4. In GitHub, create the environment named by `github_environment` (default `prod`) and
   store the outputs `deploy_role_arn`, `site_bucket_name`, `cloudfront_distribution_id`, `aws_region` as variables.

Variables to set: `github_owner`, `github_repo` (required). Optional: `aws_region` (us-east-1),
`project_name` (gravity-game), `github_environment` (prod), `site_bucket_name`,
`create_github_oidc_provider` (true; set false plus `github_oidc_provider_arn` if the account already has one),
`price_class` (PriceClass_100).

Outputs: `site_bucket_name`, `cloudfront_distribution_id`, `cloudfront_domain_name`, `site_url`,
`deploy_role_arn`, `aws_region`.

## Security model

- Bucket: all public access blocked, `BucketOwnerEnforced`, versioning, SSE-S3, TLS-only deny.
  Only the CloudFront service principal may `s3:GetObject`, and only when `aws:SourceArn` equals this distribution.
- Deploy role: trust requires `aud = sts.amazonaws.com` and `sub = repo:<owner>/<repo>:environment:<environment>`
  (exact match, no wildcards). Permissions: `s3:ListBucket`/`GetBucketLocation` on the bucket;
  `s3:PutObject`/`GetObject`/`DeleteObject` on its objects; `cloudfront:CreateInvalidation`/`GetInvalidation`
  on this distribution. No other actions or resources.
- Limitation: with the default CloudFront certificate the minimum TLS version cannot be set
  (viewers may negotiate below TLS 1.2). Fixing it needs a custom domain and ACM certificate, out of scope for now.

## Caching

| Path | TTL | Why |
| --- | --- | --- |
| default (`index.html`) | 60 s (max 300 s) | Entry point references the hashed bundles, so it must refresh quickly. |
| `assets/images/*` (WebP, WebM, MP4), `assets/audio/*` | 1 day | Copied from `public/` by Vite without hashes; names do not change with content. |
| `assets/*` (Vite bundles) | 1 year | File names carry a content hash. |

## Content-Security-Policy

Derived from the actual code: `index.html` loads one module script and one stylesheet from the same origin,
has no inline `<script>`, `<style>` or `style=""` attributes; `src/` sets styles via the CSSOM
(`element.style.x = ...`), which `style-src` does not block; images and audio are same-origin files; no network calls.

| Directive | Value | Reason |
| --- | --- | --- |
| `default-src` | `'self'` | Deny anything not listed. |
| `script-src` | `'self'` | Only the bundled module; no inline scripts or `eval`. |
| `style-src` | `'self'` | Only the bundled CSS. No `'unsafe-inline'` needed. Revisit if inline styles are added. |
| `img-src` | `'self' data:` | Same-origin WebP/PNG; `data:` allowed for small inlined images Vite may emit. |
| `media-src` | `'self'` | `new Audio()` loads same-origin MP3s; the background `<video>` loads same-origin WebM/MP4. |
| `font-src` | `'self'` | No web fonts today. |
| `connect-src` | `'self'` | The game makes no requests; same-origin only. |
| `object-src` | `'none'` | No plugins. |
| `base-uri` | `'self'` | Blocks `<base>` injection. |
| `form-action` | `'self'` | No external form targets. |
| `frame-ancestors` | `'none'` | Prevents clickjacking (paired with `X-Frame-Options: DENY`). |

Other headers: `Strict-Transport-Security` (2 years, includeSubDomains, no preload), `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` disabling unused sensors and payment/USB.
