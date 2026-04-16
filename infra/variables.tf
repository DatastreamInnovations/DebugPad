# -------------------------------------------------------------------
# Input variables (alphabetical)
#
# Sensitive values (API tokens) should be set as workspace variables
# in HCP Terraform, never in .tfvars files committed to version control.
# -------------------------------------------------------------------

variable "cloudflare_account_id" {
  description = "Cloudflare account ID that owns the Pages project."
  type        = string
}

variable "cloudflare_api_token" {
  description = "Cloudflare API token with Pages and DNS permissions."
  sensitive   = true
  type        = string
}

variable "pages_project_name" {
  default     = "debug-tools"
  description = "Name of the Cloudflare Pages project. Also determines the *.pages.dev subdomain."
  type        = string
}

variable "production_branch" {
  default     = "main"
  description = "Git branch that triggers production deployments."
  type        = string
}
