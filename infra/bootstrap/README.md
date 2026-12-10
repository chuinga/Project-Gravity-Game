# Bootstrap (one-time, run by the repository owner)

This separate Terraform root creates the S3 bucket that stores the remote state
of `infra/terraform`. It uses **local state** (the bucket cannot store its own
state before it exists). Run it once, by hand, with your own AWS credentials.
CI never runs it.

## Steps

1. Authenticate to the target AWS account (for example `aws sso login` or
   exported credentials). Use an identity that can create S3 buckets.
2. Create the bucket:

   ```sh
   cd infra/bootstrap
   terraform init
   terraform apply
   ```

   The bucket is named `<project_name>-tfstate-<account id>` unless you set
   `-var state_bucket_name=...`.
3. Copy the `state_bucket_name` output into the main root's backend file:

   ```sh
   cd ../terraform
   cp backend.hcl.example backend.hcl   # edit bucket and region
   terraform init -backend-config=backend.hcl
   ```

   `backend.hcl` is git-ignored. The backend uses S3 native locking
   (`use_lockfile = true`, Terraform >= 1.10), so no DynamoDB table is needed.
4. Keep `infra/bootstrap/terraform.tfstate` safe (it is git-ignored). It only
   tracks the state bucket; losing it means re-importing the bucket
   (`terraform import aws_s3_bucket.state <bucket>`) if you ever change it.

The state bucket has versioning, AES256 encryption, all public access blocked,
a TLS-only policy and `prevent_destroy`.
