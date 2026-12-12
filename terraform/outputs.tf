output "github_deploy_role_arn" {
  value       = aws_iam_role.github_deploy.arn
  description = "Put this in the GitHub secret AWS_ROLE_ARN after the first apply."
}

output "test_api_url" {
  value       = aws_lambda_function_url.test.function_url
  description = "Test API. Local frontend on the test branch calls this."
}

output "prod_api_url" {
  value       = aws_lambda_function_url.prod.function_url
  description = "Production API. The GitHub Pages build calls this."
}
