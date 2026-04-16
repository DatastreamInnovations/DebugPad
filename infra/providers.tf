# -------------------------------------------------------------------
# Provider requirements
#
# The Cloudflare provider manages Pages projects, DNS, and other
# Cloudflare resources. Authentication is via API token stored as
# a sensitive variable in HCP Terraform (never committed to code).
#
# Provider docs: https://registry.terraform.io/providers/cloudflare/cloudflare/latest
# -------------------------------------------------------------------

terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.0"
    }
  }
}

provider "cloudflare" {
  api_token = var.cloudflare_api_token
}
