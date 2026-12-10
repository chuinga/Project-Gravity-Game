# Porkbun API access (for later DNS automation)

Today the DNS records are added by hand in Porkbun. Use this guide when you want scripts or Terraform to manage them.

## 1. Enable API access

1. Sign in to Porkbun and open **Domain Management**.
2. Find `mfpmartins.dev`, click **Details**, and switch **API ACCESS** to enabled. The API refuses requests for a domain until this is on.
3. Open **Account, API Access** (https://porkbun.com/account/api) and click **Create API Key**. Porkbun shows an **API key** (starts with `pk1_`) and a **secret key** (starts with `sk1_`). The secret is shown once. Save it in a password manager straight away.

## 2. Store the credentials

- **Never commit them.** Not in `.tf`, `.tfvars`, `.env` files tracked by git, docs or workflow files. The repository runs a secret scan in CI and GitHub push protection, but do not rely on them.
- **GitHub Actions:** Settings, Secrets and variables, Actions, New repository secret. Create `PORKBUN_API_KEY` and `PORKBUN_SECRET_API_KEY`. Reference them as `${{ secrets.PORKBUN_API_KEY }}` in a workflow.
- **Local shell (PowerShell):**
  ```powershell
  $env:PORKBUN_API_KEY = "pk1_..."
  $env:PORKBUN_SECRET_API_KEY = "sk1_..."
  ```
  Set them per session, or store them in a user-level secret store. Keep them out of the repo folder.
- **Rotate** by deleting the key in Porkbun and creating a new one if either value leaks.

## 3. Terraform option

A community provider exists in the Terraform registry (`cullenmcdermott/porkbun`). It is not official, so check its maintenance status and pin the version before use. Example sketch:

```hcl
terraform {
  required_providers {
    porkbun = {
      source  = "cullenmcdermott/porkbun"
      version = "~> 0.3" # pin and verify
    }
  }
}

# Reads PORKBUN_API_KEY and PORKBUN_SECRET_API_KEY from the environment.
provider "porkbun" {}

resource "porkbun_dns_record" "gravity" {
  domain  = "mfpmartins.dev"
  type    = "CNAME"
  name    = "gravity"
  content = "d3v3felxv00x6i.cloudfront.net" # site stack output cloudfront_domain_name
  ttl     = 600
}
```

Keep this in a separate stack from the AWS site stack, because `mfpmartins.dev` also serves other projects (`expenses.`, and others later). Import the existing records before the first apply so Terraform does not duplicate or delete them. In particular, never let it remove the ACM validation CNAME.

## 4. Direct API check

```powershell
$body = @{ apikey = $env:PORKBUN_API_KEY; secretapikey = $env:PORKBUN_SECRET_API_KEY } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri https://api.porkbun.com/api/json/v3/dns/retrieve/mfpmartins.dev -Body $body -ContentType application/json
```
