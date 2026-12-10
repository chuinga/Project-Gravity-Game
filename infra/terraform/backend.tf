# Remote state in S3 with native lockfile locking (no DynamoDB table).
# Bucket, key and region are NOT hardcoded: supply them at init time:
#   terraform init -backend-config=backend.hcl
# See backend.hcl.example and infra/bootstrap/README.md.
terraform {
  backend "s3" {
    use_lockfile = true
    encrypt      = true
  }
}
