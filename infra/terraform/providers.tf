provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.github_environment
      ManagedBy   = "terraform"
    }
  }
}

# CloudFront only accepts ACM certificates from us-east-1, whatever aws_region is.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
}
