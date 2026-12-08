import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/contact", {
  title: "Contact",
  description: "Get in touch with the DebugPad team.",
});

export default function ContactPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-ink">Contact</h1>
      <div className="mt-6 max-w-none space-y-4 text-muted">
        <p>
          Have feedback, a bug report, or a tool suggestion? Open an issue on{" "}
          <a
            href="https://github.com/DatastreamInnovations/DebugPad/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-link underline hover:text-link-hover"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </PageContainer>
  );
}
