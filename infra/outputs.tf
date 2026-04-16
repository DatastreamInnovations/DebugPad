# -------------------------------------------------------------------
# Outputs (alphabetical)
# -------------------------------------------------------------------

output "pages_project_name" {
  description = "The Cloudflare Pages project name."
  value       = cloudflare_pages_project.site.name
}

output "pages_subdomain" {
  description = "The default *.pages.dev URL for the site."
  value       = "${cloudflare_pages_project.site.name}.pages.dev"
}
