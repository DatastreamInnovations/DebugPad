import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/about", {
  title: "About",
  description: "About DebugPad — free, client-side developer tools.",
});

export default function AboutPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-ink">About</h1>
      <div className="mt-6 max-w-none space-y-4 text-muted">
        <p>
          DebugPad is a collection of free, fast, client-side developer
          utilities. Every tool runs entirely in your browser; your input is
          not uploaded.
        </p>
        <p>
          Built with performance and privacy in mind, DebugPad is open source
          and designed to be the quickest way to encode, decode, format, and
          inspect data during development.
        </p>
      </div>
    </PageContainer>
  );
}
