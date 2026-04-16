# -------------------------------------------------------------------
# Remote state — HCP Terraform
#
# Prerequisites:
#   1. Create an HCP Terraform organization (or use an existing one).
#   2. Set the TF_CLOUD_ORGANIZATION env var or replace the placeholder.
#   3. `terraform login` to authenticate.
# -------------------------------------------------------------------

terraform {
  cloud {
    organization = "REPLACE_ME" # TODO: replace with your HCP Terraform org

    workspaces {
      name = "debug-tools"
    }
  }
}
