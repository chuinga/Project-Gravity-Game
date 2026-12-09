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
