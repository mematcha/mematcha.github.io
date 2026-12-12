# Deploy and verify

Push to `test` deploys `portfolio-api-test`, which reads the `test_` tables. Run the Vite app locally against that URL.

Push to `main` deploys `portfolio-api-prod`, which reads the production tables, then publishes the static site to GitHub Pages.

The first `terraform apply` is local. After that, GitHub Actions applies Terraform and uploads the function code. See [terraform.md](terraform.md).
