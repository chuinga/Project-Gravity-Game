output "site_bucket_name" {
  description = "Name of the private S3 bucket holding the built site."
  value       = aws_s3_bucket.site.bucket
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID (used for cache invalidation)."
  value       = aws_cloudfront_distribution.site.id
}

output "cloudfront_domain_name" {
  description = "Default CloudFront domain serving the game."
  value       = aws_cloudfront_distribution.site.domain_name
}

output "site_url" {
  description = "HTTPS URL of the game (custom domain when set, otherwise the CloudFront domain)."
  value       = "https://${local.custom_domain ? var.domain_name : aws_cloudfront_distribution.site.domain_name}"
}

output "deploy_role_arn" {
  description = "IAM role ARN for GitHub Actions to assume via OIDC."
  value       = aws_iam_role.deploy.arn
}

output "aws_region" {
  description = "Region of the site bucket."
  value       = var.aws_region
}

output "custom_domain_url" {
  description = "HTTPS URL on the custom domain, or null when domain_name is not set."
  value       = local.custom_domain ? "https://${var.domain_name}" : null
}

output "dns_instructions" {
  description = "Manual DNS step for the custom domain (DNS is at Porkbun)."
  value = local.custom_domain ? join("\n", [
    "In Porkbun (DNS for ${var.acm_certificate_domain}), add this record:",
    "  Type: CNAME",
    "  Host: ${trimsuffix(var.domain_name, ".${var.acm_certificate_domain}")}",
    "  Answer: ${aws_cloudfront_distribution.site.domain_name}",
    "Keep the existing ACM validation CNAME in Porkbun so the certificate renews.",
  ]) : "No custom domain set. The site is served at https://${aws_cloudfront_distribution.site.domain_name}"
}