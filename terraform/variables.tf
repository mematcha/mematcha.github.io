variable "region" {
  type        = string
  description = "AWS region for the Lambda functions."
  default     = "us-east-1"
}

variable "github_repository" {
  type        = string
  description = "GitHub repository allowed to deploy, as owner/name."
  default     = "mematcha/mematcha.github.io"
}

variable "tf_state_bucket" {
  type        = string
  description = "Existing S3 bucket for Terraform state. Create this once before the first apply."
}

variable "supabase_url" {
  type        = string
  description = "Supabase project URL. The Lambda reads this. The browser does not."
  sensitive   = true
}

variable "supabase_anon_key" {
  type        = string
  description = "Supabase anon key. The Lambda reads this. The browser does not."
  sensitive   = true
}

variable "cors_origins" {
  type        = list(string)
  description = "Browser origins allowed to call the Lambda function URLs."
  default     = ["http://127.0.0.1:5173", "http://localhost:5173", "https://mematcha.github.io"]
}
