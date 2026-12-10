variable "aws_region" {
  description = "AWS region for the S3 bucket and IAM resources (CloudFront is global)."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Short name used as a prefix for resource names."
  type        = string
  default     = "gravity-game"
}

variable "site_bucket_name" {
  description = "Optional explicit name for the site bucket. Defaults to <project_name>-site-<account id>."
  type        = string
  default     = null
}

variable "github_owner" {
  description = "GitHub user or organisation that owns the repository."
  type        = string
}

variable "github_repo" {
  description = "GitHub repository name (without owner)."
  type        = string
}

variable "github_environment" {
  description = "GitHub Actions environment allowed to assume the deploy role (OIDC sub claim)."
  type        = string
  default     = "prod"
}

variable "create_github_oidc_provider" {
  description = "Create the GitHub OIDC provider. Set to false if the account already has one (an account can have only one per URL) and pass github_oidc_provider_arn."
  type        = bool
  default     = true
}

variable "github_oidc_provider_arn" {
  description = "ARN of an existing GitHub OIDC provider. Required when create_github_oidc_provider is false."
  type        = string
  default     = null

  validation {
    condition     = var.create_github_oidc_provider || var.github_oidc_provider_arn != null
    error_message = "github_oidc_provider_arn must be set when create_github_oidc_provider is false."
  }
}

variable "price_class" {
  description = "CloudFront price class."
  type        = string
  default     = "PriceClass_100"
}

variable "domain_name" {
  description = "Optional custom hostname for the site, for example gravity.mfpmartins.dev. DNS is managed outside Terraform (Porkbun). Null keeps the default *.cloudfront.net domain."
  type        = string
  default     = null
  validation {
    condition     = var.domain_name == null ? true : can(regex("^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,63}$", var.domain_name))
    error_message = "domain_name must be a lowercase hostname such as gravity.mfpmartins.dev."
  }
}

variable "acm_certificate_domain" {
  description = "Domain of the existing ISSUED ACM certificate (us-east-1) to reuse when domain_name is set. A wildcard certificate for *.mfpmartins.dev is found by its primary domain, mfpmartins.dev. Ignored when acm_certificate_arn is set."
  type        = string
  default     = "mfpmartins.dev"
}

variable "acm_certificate_arn" {
  description = "Optional ARN of an ISSUED us-east-1 ACM certificate covering domain_name. Skips the lookup by acm_certificate_domain."
  type        = string
  default     = null
}
