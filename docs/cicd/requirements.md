# CI/CD

`.github/workflows/deploy.yml` runs on `test` and `main`.

Pull requests to those branches run the API tests. A push also assumes `AWS_ROLE_ARN`, applies Terraform, and uploads the Lambda zip.

| Branch | API | Tables | Site |
|--------|-----|--------|------|
| `test` | `portfolio-api-test` | `test_` tables | Local Vite app. Pages are not published |
| `main` | `portfolio-api-prod` | production tables | GitHub Pages at https://mematcha.github.io |

GitHub secrets: `AWS_ROLE_ARN`, `TF_STATE_BUCKET`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`.

The role does not exist until the first local `terraform apply`. See [terraform.md](../infrastructure/terraform.md).
