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
