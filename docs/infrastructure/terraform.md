# Terraform

Terraform creates two Lambda functions and the GitHub Actions role that can update them. The first apply is local, with an AWS admin user. Later applies run in GitHub Actions.

## Create once

1. An S3 bucket in `us-east-1` for state. Do not set a location constraint.
2. `terraform/terraform.tfvars` from `terraform.tfvars.example`. Put the real Supabase URL and anon key there. Do not commit that file.

## Apply

```bash
cd terraform
terraform init -backend-config="bucket=YOUR_STATE_BUCKET" -backend-config="region=us-east-1"
terraform apply
```

Copy `github_deploy_role_arn` into the GitHub secret `AWS_ROLE_ARN`. Also set `TF_STATE_BUCKET`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`.

`test_api_url` is what the local frontend calls. `prod_api_url` is what the GitHub Pages build calls.

| File | Creates |
|------|---------|
| `iam.tf` | GitHub OIDC provider and the deploy role |
| `lambda.tf` | `portfolio-api-test` and `portfolio-api-prod`, plus public function URLs |
| `outputs.tf` | Role ARN and the two API URLs |
