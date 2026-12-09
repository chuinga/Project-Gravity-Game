# Owner manual steps

These steps need your AWS account or GitHub admin rights. Nothing in the repository does them for you. Do them in order.

- [ ] 1. **Bootstrap state.** Sign in to AWS and run `terraform init && terraform apply` in `infra/bootstrap`. Note the `state_bucket_name` output.
- [ ] 2. **Apply the site stack.** In `infra/terraform`: copy `backend.hcl.example` to `backend.hcl` and `terraform.tfvars.example` to `terraform.tfvars`, fill them in (the example already has `create_github_oidc_provider = false` with the ARN of the OIDC provider that exists in account 058264503354, and `domain_name = "gravity.mfpmartins.dev"`), then run `terraform init -backend-config=backend.hcl`, `terraform plan` (read it), `terraform apply`.
- [ ] 2a. **Add the Porkbun DNS record** (only with `domain_name` set). After the apply, in Porkbun add `CNAME gravity -> <cloudfront_domain_name>` (the `dns_instructions` output prints it). Do not delete the existing ACM DNS validation CNAME for the `*.mfpmartins.dev` certificate. ACM needs it to renew the certificate automatically. Check there is no wildcard `*` record that conflicts, then open `https://gravity.mfpmartins.dev`.
- [ ] 3. **Create the GitHub environment `prod`** (Settings, Environments). Optionally add yourself as required reviewer so each deploy needs approval. The name must match `github_environment`, because the AWS role trusts only that environment.
- [ ] 4. **Set repository variables** from the Terraform outputs: `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` (table in `docs/infrastructure.md`).
- [ ] 5. **Protect `main`** (Settings, Branches or Rulesets): require a pull request with review, require the `ci.yml` checks (Lint, test, build; Dependency audit; Secret scan; Terraform fmt, validate, tflint), block force pushes.
- [ ] 6. **Enable secret scanning and push protection** (Settings, Code security).
- [ ] 7. **Enable Dependabot alerts** and **private vulnerability reporting** (Settings, Code security). `SECURITY.md` refers to the latter.
- [ ] 8. **First deploy and verification.** Merge the branch to `main` (or run the Deploy workflow manually, then approve it if you set a reviewer). Open `site_url` (`https://gravity.mfpmartins.dev`), play a round, check images and audio load, check the console for CSP errors, and run `curl -sI <site_url>` to see the security headers.
- [ ] 9. **Decide on retiring GitHub Pages** using the cutover checklist in `docs/decisions.md`, then update the README links to the new URL.
- [ ] 10. **Choose a LICENSE** and add the file. Update the License section in the README.
- [ ] 11. **Verify rights** to the images and audio in `public/assets/`. Replace or credit anything you cannot redistribute.
