data "archive_file" "placeholder" {
  type        = "zip"
  source_dir  = "${path.module}/placeholder"
  output_path = "${path.module}/.placeholder.zip"
}

resource "aws_lambda_function" "test" {
  function_name    = "portfolio-api-test"
  role             = aws_iam_role.lambda.arn
  runtime          = "python3.12"
  handler          = "app.handler.handler"
  filename         = data.archive_file.placeholder.output_path
  source_code_hash = data.archive_file.placeholder.output_base64sha256
  timeout          = 15
  memory_size      = 256

  environment {
    variables = {
      SUPABASE_URL      = var.supabase_url
      SUPABASE_ANON_KEY = var.supabase_anon_key
      SUPABASE_DATASET  = "test"
    }
  }

  lifecycle {
    ignore_changes = [filename, source_code_hash]
  }
}

resource "aws_lambda_function" "prod" {
  function_name    = "portfolio-api-prod"
  role             = aws_iam_role.lambda.arn
  runtime          = "python3.12"
  handler          = "app.handler.handler"
  filename         = data.archive_file.placeholder.output_path
  source_code_hash = data.archive_file.placeholder.output_base64sha256
  timeout          = 15
  memory_size      = 256

  environment {
    variables = {
      SUPABASE_URL      = var.supabase_url
      SUPABASE_ANON_KEY = var.supabase_anon_key
      SUPABASE_DATASET  = "prod"
    }
  }

  lifecycle {
    ignore_changes = [filename, source_code_hash]
  }
}

resource "aws_lambda_function_url" "test" {
  function_name      = aws_lambda_function.test.function_name
  authorization_type = "NONE"
}

resource "aws_lambda_function_url" "prod" {
  function_name      = aws_lambda_function.prod.function_name
  authorization_type = "NONE"
}

resource "aws_lambda_permission" "test_url" {
  statement_id           = "FunctionURLAllowPublicAccess"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.test.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "prod_url" {
  statement_id           = "FunctionURLAllowPublicAccess"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.prod.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "test_invoke" {
  statement_id             = "FunctionURLAllowInvokeAction"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.test.function_name
  principal                = "*"
  invoked_via_function_url = true
}

resource "aws_lambda_permission" "prod_invoke" {
  statement_id             = "FunctionURLAllowInvokeAction"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.prod.function_name
  principal                = "*"
  invoked_via_function_url = true
}

resource "aws_cloudwatch_event_rule" "prod_database_health" {
  name        = "portfolio-api-prod-database-health"
  description = "Run the production database health check every three days at midnight."
  # CloudWatch Events evaluates cron in UTC. 05:00 UTC is midnight Eastern
  # Standard Time and is compatible with the pinned provider.
  schedule_expression = "cron(0 5 */3 * ? *)"
}

resource "aws_cloudwatch_event_target" "prod_database_health" {
  rule = aws_cloudwatch_event_rule.prod_database_health.name
  arn  = aws_lambda_function.prod.arn
}

resource "aws_lambda_permission" "prod_database_health" {
  statement_id  = "AllowEventBridgeDatabaseHealth"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.prod.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.prod_database_health.arn
}
