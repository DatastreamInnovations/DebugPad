# -------------------------------------------------------------------
# Cloudflare Pages project
#
# This resource creates and configures the Pages project. Actual
# deployments are handled by CI (GitHub Actions + wrangler-action),
# not by Terraform. Terraform owns the project definition and build
# configuration; CI owns the deploy lifecycle.
#
# Resource docs: https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs/resources/pages_project
# -------------------------------------------------------------------

resource "cloudflare_pages_project" "site" {
  # Required
  account_id = var.cloudflare_account_id
  name       = var.pages_project_name

  # Build & deployment configuration
  build_config = {
    build_command   = "npm run build"
    destination_dir = "out"
  }

  deployment_configs = {
    production = {
      compatibility_date = "2025-04-01"

      environment_variables = {
        NODE_VERSION = {
          type  = "plain_text"
          value = "22"
        }
      }
    }

    preview = {
      compatibility_date = "2025-04-01"

      environment_variables = {
        NODE_VERSION = {
          type  = "plain_text"
          value = "22"
        }
      }
    }
  }

  production_branch = var.production_branch
}

# -------------------------------------------------------------------
# Custom domain (commented out — enable when domain is ready)
#
# Prerequisites:
#   1. Add the domain's zone to Cloudflare.
#   2. Add a `cloudflare_zone` data source or zone_id variable.
#   3. Uncomment and configure the resources below.
# -------------------------------------------------------------------

# variable "custom_domain" {
#   default     = "debugtools.dev"
#   description = "Custom domain for the Pages project."
#   type        = string
# }
#
# variable "cloudflare_zone_id" {
#   description = "Cloudflare zone ID for the custom domain."
#   type        = string
# }
#
# resource "cloudflare_pages_domain" "custom" {
#   account_id   = var.cloudflare_account_id
#   domain       = var.custom_domain
#   project_name = cloudflare_pages_project.site.name
# }
#
# resource "cloudflare_dns_record" "pages_cname" {
#   zone_id = var.cloudflare_zone_id
#   name    = var.custom_domain
#   content = "${cloudflare_pages_project.site.name}.pages.dev"
#   type    = "CNAME"
#   proxied = true
# }
